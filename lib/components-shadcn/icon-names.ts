import type { Component } from "vue";
import { ICONS } from "./icon-catalogue";

/**
 * Lucide name handling, in ONE place.
 *
 * `Icon.vue` renders a name and `BIconPicker.vue` offers the names to choose
 * from; if the two disagree about what a name looks like, the picker quietly
 * writes values that render as nothing. So the conversion and the catalogue
 * are defined together here and both components import them.
 */
export const toPascalCase = (name: string): string =>
  name
    .split(/[-_]/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join("");

/** The component for a name in either spelling, or undefined when unknown. */
export function resolveIcon(name?: string | null): Component | undefined {
  if (!name) return undefined;
  const key = /[a-z][A-Z]/.test(name) ? name : toPascalCase(name);
  const icon = ICONS[key];
  if (!icon && import.meta.env.DEV) warnMissing(key);
  return icon;
}

const warned = new Set<string>();
function warnMissing(key: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(
    `Icon "${key}" is not in core-fe-lib's icon-catalogue.ts: add it there if it is a Lucide icon.`
  );
}

const toKebab = (name: string): string =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

/**
 * Every glyph of the catalogue, as the kebab name to store. Filtered by
 * round-tripping through `resolveIcon`: a name that renders blank is never
 * offered.
 */
export const iconNames: string[] = Object.keys(ICONS)
  .map(toKebab)
  .filter((n) => ICONS[toPascalCase(n)])
  .sort();
