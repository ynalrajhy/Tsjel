import { useSyncExternalStore } from "react";
import type { GameType } from "../games/types";

/**
 * Tiny hash router. Using the URL hash (#/game/abc) means the phone's
 * back button/gesture works naturally and pages can be refreshed safely.
 */
export type Route =
  | { name: "home" }
  | { name: "setup"; type: GameType }
  | { name: "game"; id: string }
  | { name: "history" };

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "new" && (parts[1] === "kout" || parts[1] === "baloot" || parts[1] === "hand"))
    return { name: "setup", type: parts[1] };
  if (parts[0] === "game" && parts[1]) return { name: "game", id: parts[1] };
  if (parts[0] === "history") return { name: "history" };
  return { name: "home" };
}

export function href(r: Route): string {
  switch (r.name) {
    case "home":
      return "#/";
    case "setup":
      return `#/new/${r.type}`;
    case "game":
      return `#/game/${r.id}`;
    case "history":
      return "#/history";
  }
}

// How many in-app pages we pushed, so "back" never leaves the site.
let depth = 0;
if (typeof window !== "undefined") window.addEventListener("popstate", () => (depth = Math.max(0, depth - 1)));

export function navigate(r: Route, replace = false) {
  const h = href(r);
  try {
    if (replace) history.replaceState(null, "", h);
    else {
      history.pushState(null, "", h);
      depth++;
    }
  } catch {
    // Some embedded/sandboxed browsers block history changes: fall back to plain hash.
    location.hash = h;
  }
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** Go back if we came from inside the app, otherwise go home. */
export function goBack() {
  if (depth > 0) history.back();
  else navigate({ name: "home" }, true);
}

function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => "");
  return parse(hash);
}
