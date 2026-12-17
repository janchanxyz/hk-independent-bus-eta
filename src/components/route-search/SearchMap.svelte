<script lang="ts">
  import { onMount } from "svelte";
  import maplibregl from "maplibre-gl";
  import "maplibre-gl/dist/maplibre-gl.css";
  import type { Location } from "hk-bus-eta";
  import { db } from "../../stores/db";
  import { language } from "../../stores/language";
  import { resolvedTheme } from "../../stores/theme";
  import { buildStyle } from "../map/style";
  import { ensurePMTilesProtocol } from "../../lib/pmtilesProtocol";
  import { resolveMapLabelUrl } from "../../lib/mapLabelUrl";

  export type SearchRoute = { routeId: string; on: number; off: number };

  let {
    start,
    end = null,
    routes = [],
  }: {
    start: Location;
    end?: Location | null;
    routes?: SearchRoute[];
  } = $props();

  let el: HTMLDivElement;
  let map: maplibregl.Map | null = null;
  let markers: maplibregl.Marker[] = [];

  function clearOverlays() {
    markers.forEach((m) => m.remove());
    markers = [];
    if (!map) return;
    if (map.getLayer("walk-lines-layer")) map.removeLayer("walk-lines-layer");
    if (map.getSource("walk-lines")) map.removeSource("walk-lines");
    for (let i = 0; i < 4; i++) {
      if (map.getLayer("bus-" + i)) map.removeLayer("bus-" + i);
      if (map.getSource("bus-" + i)) map.removeSource("bus-" + i);
    }
  }

  function addPin(loc: Location, color: string, size = 18) {
    const node = document.createElement("div");
    node.style.cssText =
      "width:" + size + "px;height:" + size + "px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:" +
      color +
      ";border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);";
    markers.push(
      new maplibregl.Marker({ element: node, anchor: "bottom" })
        .setLngLat([loc.lng, loc.lat])
        .addTo(map!)
    );
  }

  function addStopDot(loc: Location, active: boolean) {
    const node = document.createElement("div");
    node.style.cssText =
      "width:12px;height:12px;border-radius:50%;background:" +
      (active ? "#fedb00" : "#333") +
      ";border:2px solid #fff;";
    markers.push(
      new maplibregl.Marker({ element: node }).setLngLat([loc.lng, loc.lat]).addTo(map!)
    );
  }

  function paint() {
    if (!map || !map.isStyleLoaded()) return;
    clearOverlays();
    addPin(start, "#2e7d32", 22);
    if (end) addPin(end, "#c62828", 22);

    const colors = ["#1b6bc5", "#e65100", "#6a1b9a", "#00838f"];
    const walkPoints: Location[] = [start];

    routes.forEach((r, i) => {
      const entry = $db.routeList?.[r.routeId];
      if (!entry) return;
      const stopIds =
        Object.values(entry.stops || {}).sort((a, b) => b.length - a.length)[0] || [];
      const onLoc = $db.stopList[stopIds[r.on]]?.location;
      const offLoc = $db.stopList[stopIds[r.off]]?.location;
      if (onLoc) walkPoints.push(onLoc);
      if (offLoc) walkPoints.push(offLoc);

      const coords = stopIds
        .slice(r.on, r.off + 1)
        .map((id) => $db.stopList[id]?.location)
        .filter(Boolean)
        .map((loc) => [loc!.lng, loc!.lat] as [number, number]);
      if (coords.length >= 2) {
        map!.addSource("bus-" + i, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: coords },
          },
        });
        map!.addLayer({
          id: "bus-" + i,
          type: "line",
          source: "bus-" + i,
          paint: { "line-color": colors[i % colors.length], "line-width": 4 },
        });
      }
      stopIds.slice(r.on, r.off + 1).forEach((id, offset) => {
        const loc = $db.stopList[id]?.location;
        if (loc) addStopDot(loc, offset === 0);
      });
    });

    if (end) walkPoints.push(end);

    const walkFeatures: GeoJSON.Feature[] = [];
    for (let i = 0; i < Math.floor(walkPoints.length / 2); ++i) {
      const a = walkPoints[i * 2];
      const b = walkPoints[i * 2 + 1];
      if (!a || !b) continue;
      walkFeatures.push({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            [a.lng, a.lat],
            [b.lng, b.lat],
          ],
        },
      });
    }
    if (walkFeatures.length) {
      map.addSource("walk-lines", {
        type: "geojson",
        data: { type: "FeatureCollection", features: walkFeatures },
      });
      map.addLayer({
        id: "walk-lines-layer",
        type: "line",
        source: "walk-lines",
        paint: {
          "line-color": "green",
          "line-width": 3,
          "line-dasharray": [2, 2],
        },
      });
    }

    const bounds = new maplibregl.LngLatBounds([start.lng, start.lat], [start.lng, start.lat]);
    if (end) bounds.extend([end.lng, end.lat]);
    walkPoints.forEach((p) => bounds.extend([p.lng, p.lat]));
    map.fitBounds(bounds, { padding: 40, maxZoom: 15 });
  }

  onMount(() => {
    ensurePMTilesProtocol();
    map = new maplibregl.Map({
      container: el,
      style: buildStyle({
        colorMode: $resolvedTheme === "dark" ? "dark" : "light",
        labelTileUrl: resolveMapLabelUrl(
          import.meta.env.VITE_MAP_LABEL_URL as string | undefined,
          $language
        ),
      }),
      center: [start.lng, start.lat],
      zoom: 13,
    });
    map.on("load", () => paint());
    return () => {
      clearOverlays();
      map?.remove();
      map = null;
    };
  });

  $effect(() => {
    start;
    end;
    routes;
    if (map?.isStyleLoaded()) paint();
  });
</script>

<div class="map" bind:this={el} role="presentation" aria-hidden="true"></div>

<style>
  .map { width: 100%; height: 30vh; min-height: 160px; }
</style>
