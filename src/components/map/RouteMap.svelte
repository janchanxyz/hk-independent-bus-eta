<script lang="ts">
  import { onMount } from "svelte";
  import maplibregl from "maplibre-gl";
  import "maplibre-gl/dist/maplibre-gl.css";
  import { db } from "../../stores/db";
  import { resolvedTheme } from "../../stores/theme";
  import { buildStyle } from "./style";
  import { ensurePMTilesProtocol } from "../../lib/pmtilesProtocol";
  import { resolveMapLabelUrl } from "../../lib/mapLabelUrl";
  import { language } from "../../stores/language";

  let { routeId, selectedSeq = 0 }: { routeId: string; selectedSeq?: number } = $props();
  let el: HTMLDivElement;
  let map: maplibregl.Map | null = null;
  let markers: maplibregl.Marker[] = [];

  function stopCoords() {
    const route = $db.routeList?.[routeId];
    const co = route?.co?.[0];
    const stopIds = (co && route?.stops?.[co]) || [];
    return stopIds
      .map((id) => $db.stopList[id]?.location)
      .filter(Boolean)
      .map((loc) => [loc!.lng, loc!.lat] as [number, number]);
  }

  function paintRoute() {
    if (!map) return;
    const coords = stopCoords();
    markers.forEach((m) => m.remove());
    markers = [];
    if (map.getLayer("route-line")) map.removeLayer("route-line");
    if (map.getSource("route")) map.removeSource("route");
    if (coords.length === 0) return;
    map.addSource("route", {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates: coords },
      },
    });
    map.addLayer({
      id: "route-line",
      type: "line",
      source: "route",
      paint: { "line-color": "#1b6bc5", "line-width": 4 },
    });
    coords.forEach((c, i) => {
      const marker = document.createElement("div");
      marker.style.cssText =
        "width:14px;height:14px;border-radius:50%;background:" +
        (i === selectedSeq ? "#fedb00" : "#444") +
        ";border:2px solid #fff;";
      markers.push(new maplibregl.Marker({ element: marker }).setLngLat(c).addTo(map!));
    });
    if (coords[selectedSeq]) {
      map.easeTo({ center: coords[selectedSeq], zoom: Math.max(map.getZoom(), 14) });
    }
  }

  onMount(() => {
    ensurePMTilesProtocol();
    const coords = stopCoords();
    const style = buildStyle({
      colorMode: $resolvedTheme === "dark" ? "dark" : "light",
      labelTileUrl: resolveMapLabelUrl(import.meta.env.VITE_MAP_LABEL_URL as string | undefined, $language),
    });
    map = new maplibregl.Map({
      container: el,
      style,
      center: coords[selectedSeq] || coords[0] || [114.177216, 22.302711],
      zoom: 13,
      attributionControl: { compact: true },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-left");
    map.on("load", () => paintRoute());
    return () => {
      markers.forEach((m) => m.remove());
      map?.remove();
      map = null;
    };
  });

  $effect(() => {
    selectedSeq;
    routeId;
    if (map?.isStyleLoaded()) paintRoute();
  });
</script>

<div class="map" bind:this={el} role="presentation" aria-hidden="true"></div>

<style>
  .map { width: 100%; height: 100%; min-height: 180px; }
</style>
