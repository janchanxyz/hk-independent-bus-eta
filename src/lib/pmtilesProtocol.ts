import maplibregl from "maplibre-gl";
import { PMTiles, Protocol } from "pmtiles";
import { CachedPMTilesSource } from "../components/map/CachedPMTilesSource";
import { VECTOR_PMTILES_URL } from "../components/map/style";

let registered = false;

export function ensurePMTilesProtocol() {
  if (registered) return;
  const protocol = new Protocol();
  const source = new CachedPMTilesSource(VECTOR_PMTILES_URL);
  protocol.add(new PMTiles(source));
  maplibregl.addProtocol("pmtiles", protocol.tile);
  registered = true;
}
