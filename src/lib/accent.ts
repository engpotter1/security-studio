import { useSyncExternalStore } from "react";

/** Dark-mode accent -> light-mode accent with enough contrast on light backgrounds. */
const LIGHT: Record<string, string> = {
  "#22D3EE": "#0E7490",
  "#38BDF8": "#0369A1",
  "#67E8F9": "#0891B2",
  "#2DD4BF": "#0F766E",
  "#5EEAD4": "#0D9488",
  "#0EA5E9": "#075985",
  "#06B6D4": "#155E75",
  "#14B8A6": "#115E59",
  "#7DD3FC": "#0284C7",
  "#0891B2": "#164E63",
  "#34D399": "#059669",
  "#22d3ee": "#0E7490",
};

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}
const isLight = () => document.documentElement.classList.contains("light");

/** Pure variant for components that already know the theme. */
export function themedAccent(dark: string, light: boolean): string {
  return light ? LIGHT[dark] ?? dark : dark;
}

/** Hook variant: re-renders when <html> toggles the .light class. */
export function useAccent(dark: string): string {
  const light = useSyncExternalStore(subscribe, isLight, () => false);
  return themedAccent(dark, light);
}
