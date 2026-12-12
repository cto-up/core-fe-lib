// @vitest-environment node
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import { describe, expect, it } from "vitest";
import preset from "./tailwind.preset.cjs";

const build = async (classes: string) =>
  (
    await postcss([
      tailwindcss({ presets: [preset], content: [{ raw: classes }] }),
    ]).process("@tailwind base; @tailwind utilities;", { from: undefined })
  ).css;

describe("the shared preset", () => {
  it("emits the animations the overlays ask for, and stills them under reduced motion", async () => {
    const css = await build(
      "data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
    );
    expect(css).toContain("@keyframes enter");
    expect(css).toContain("--tw-enter-translate-x: -100%");
    expect(css).toMatch(
      /prefers-reduced-motion: reduce\) \{\s*\[class\*="animate-in"\]/
    );
  });

  it("keeps arbitrary durations, and times animations by the named ones", async () => {
    expect(await build("duration-[240ms]")).toContain(
      "transition-duration: 240ms"
    );
    expect(await build("delay-[240ms]")).toContain("transition-delay: 240ms");
    expect(await build("ease-[linear]")).toContain(
      "transition-timing-function: linear"
    );
    expect(await build("duration-500")).toContain("animation-duration: 500ms");
    expect(await build("slide-in-from-top-[48%]")).toContain(
      "--tw-enter-translate-y: -48%"
    );
  });

  it("colours links with --link, or the primary in a product that sets none", async () => {
    expect(await build("text-link")).toContain(
      "color: hsl(var(--link, var(--primary)))"
    );
  });
});
