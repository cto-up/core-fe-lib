import { mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { describe, expect, it } from "vitest";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import TextLimit from "./TextLimit.vue";

const show = (text: string | null, max: number, locale = "en-US") =>
  mount(TextLimit, {
    props: { text, max },
    global: {
      plugins: [
        createI18n({ legacy: false, locale, messages: { "en-US": enUS, fr } }),
      ],
    },
  });
const words = (...args: Parameters<typeof show>) =>
  show(...args)
    .text()
    .replace(/\s/g, " ");

// office#867: one counter for every app.
describe("TextLimit", () => {
  it("shows near the limit only", () => {
    expect(words(null, 100)).toBe("");
    expect(words("a".repeat(80), 100)).toBe("");
    expect(words("a".repeat(81), 100)).toBe("19 characters left");
  });

  it("counts characters as the server does", () => {
    expect(words("é😀", 2)).toBe("0 characters left");
    expect(words("é😀é", 2)).toBe("1 character too many: the limit is 2");
  });

  it("says it in the person's language, red over the limit", () => {
    expect(words("a".repeat(1999), 2000)).toBe("1 character left");
    expect(show("a".repeat(2000), 2000).get("p").classes()).not.toContain(
      "text-error"
    );
    const over = show("a".repeat(4200), 2000, "fr").get("p");
    expect(over.classes()).toContain("text-error");
    expect(over.text().replace(/\s/g, " ")).toBe(
      "2 200 caractères de trop : la limite est de 2 000"
    );
    expect(words("a".repeat(1800), 2000, "fr")).toBe("200 caractères restants");
  });
});
