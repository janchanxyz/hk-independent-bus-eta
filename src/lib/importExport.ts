export type ExportPayload = {
  savedEtas?: string[];
  savedStops?: string[];
  collections?: unknown[];
  emotionCheckIns?: unknown[];
  version?: number;
};

export function buildExportPayload(): ExportPayload {
  return {
    version: 1,
    savedEtas: JSON.parse(localStorage.getItem("savedEtas") || "[]"),
    savedStops: JSON.parse(localStorage.getItem("savedStops") || "[]"),
    collections: JSON.parse(localStorage.getItem("collections") || "[]"),
    emotionCheckIns: JSON.parse(localStorage.getItem("emotion-checkins") || "[]"),
  };
}

export function applyImportPayload(payload: ExportPayload): string[] {
  const applied: string[] = [];
  if (payload.savedEtas) {
    localStorage.setItem("savedEtas", JSON.stringify(payload.savedEtas));
    applied.push("savedEtas");
  }
  if (payload.savedStops) {
    localStorage.setItem("savedStops", JSON.stringify(payload.savedStops));
    applied.push("savedStops");
  }
  if (payload.collections) {
    localStorage.setItem("collections", JSON.stringify(payload.collections));
    applied.push("collections");
  }
  if (payload.emotionCheckIns) {
    localStorage.setItem("emotion-checkins", JSON.stringify(payload.emotionCheckIns));
    applied.push("emotionCheckIns");
  }
  return applied;
}

export function decodeImportParam(data: string): ExportPayload {
  const decoded = decodeURIComponent(data);
  // try raw JSON, then base64
  try {
    return JSON.parse(decoded);
  } catch {
    try {
      return JSON.parse(atob(decoded));
    } catch {
      throw new Error("Invalid import data");
    }
  }
}
