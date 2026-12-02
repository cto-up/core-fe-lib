import { describe, expect, it } from "vitest";
import { wrongTenantWords, wrongTenantWordsIn } from "./tenant-words";

describe("the word for a tenant (office#433)", () => {
  it("is organization in every text", () => {
    const files = import.meta.glob(["./*/*.ts", "!**/*.spec.ts"], {
      eager: true,
    });
    expect(Object.keys(files).length).toBeGreaterThan(1);
    expect(wrongTenantWordsIn(files)).toEqual([]);
  });

  it("names the key of a text that says something else", () => {
    const en = {
      a: { title: "Stop this workspace?" },
      b: "Everyone in {tenant}",
      c: "Pick a Slack workspace",
      d: "Your organisation",
      e: "Your organization",
    };
    expect(wrongTenantWords(en, "en-US")).toEqual([
      "a.title: Stop this workspace?",
      "d: Your organisation",
    ]);
    expect(wrongTenantWords(en, "en-US", [/^a\./, /^d$/])).toEqual([]);
    expect(
      wrongTenantWords({ a: "Votre organisation", b: "ce tenant" }, "fr")
    ).toEqual(["b: ce tenant"]);
  });
});
