export type RouteParams = Record<string, string>;

export interface AppRoute {
  path: string;
  name: string;
}

export const APP_ROUTES: AppRoute[] = [
  { path: "/:lang", name: "home" },
  { path: "/:lang/collections/:collectionName", name: "collection" },
  { path: "/:lang/route/:id", name: "route" },
  { path: "/:lang/route/:id/:panel", name: "route" },
  { path: "/:lang/stop/:stopId", name: "stop" },
  { path: "/:lang/settings", name: "settings" },
  { path: "/:lang/notice", name: "notice" },
  { path: "/:lang/import", name: "import" },
  { path: "/:lang/import/:data", name: "import" },
  { path: "/:lang/export", name: "export" },
  { path: "/:lang/board", name: "board" },
  { path: "/:lang/stops", name: "stops" },
  { path: "/:lang/search", name: "search" },
  { path: "/:lang/emotion", name: "emotion" },
  { path: "/:lang/emotion/:tab", name: "emotion" },
  { path: "/:lang/privacy", name: "privacy" },
  { path: "/:lang/terms", name: "terms" },
  { path: "/:lang/support", name: "support" },
];

function pathToRegex(path: string): { regex: RegExp; keys: string[] } {
  const keys: string[] = [];
  let re = "";
  for (const seg of path.split("/")) {
    if (seg === "") continue;
    if (seg.startsWith(":")) {
      keys.push(seg.slice(1));
      re += "/([^/]+)";
    } else {
      re += "/" + seg;
    }
  }
  if (!re) re = "/";
  return { regex: new RegExp("^" + re + "/?$"), keys };
}

const compiled = APP_ROUTES.map((r) => ({ ...r, ...pathToRegex(r.path) }));

export function matchRoute(
  pathname: string
): { name: string; params: RouteParams } | null {
  // Prefer longer/more specific routes first
  const sorted = [...compiled].sort(
    (a, b) => b.path.length - a.path.length
  );
  for (const r of sorted) {
    const m = pathname.match(r.regex);
    if (!m) continue;
    const params: RouteParams = {};
    r.keys.forEach((k, i) => {
      if (m[i + 1] != null) params[k] = decodeURIComponent(m[i + 1]);
    });
    return { name: r.name, params };
  }
  return null;
}

export function navigate(to: string, replace = false, state?: unknown) {
  // Replacing keeps the current history state (e.g. planReturn) unless overridden.
  if (replace) history.replaceState(state === undefined ? history.state : state, "", to);
  else history.pushState(state === undefined ? null : state, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function langPath(lang: string, rest = "") {
  const r = rest.startsWith("/") ? rest : rest ? "/" + rest : "";
  return "/" + lang + r;
}
