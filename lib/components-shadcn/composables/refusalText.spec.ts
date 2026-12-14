import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it } from "vitest";
import { createI18n } from "vue-i18n";
import { defineComponent } from "vue";
import en from "../i18n/en-US/common";
import fr from "../i18n/fr/common";
import { useToast } from "../ui/toast/use-toast";
import { setErrorReportHandler } from "../support/errorReport";
import { useErrors } from "./useErrors";

const tooLong = {
  status: 422,
  body: {
    code: "text_too_long",
    field: "agenda",
    size: 4312,
    limit: 4000,
    message: "agenda is 4,312 characters",
  },
};

describe("a refused text (office#763)", () => {
  const { toasts } = useToast();
  beforeEach(() => {
    toasts.value = [];
    setErrorReportHandler(() => {});
  });

  function show(error: unknown, locale: string) {
    const i18n = createI18n({
      legacy: false,
      locale,
      messages: { "en-US": { common: en }, fr: { common: fr } },
    });
    const App = defineComponent({
      setup() {
        useErrors().handleError(error);
        return () => null;
      },
    });
    mount(App, { global: { plugins: [i18n] } });
    return toasts.value[0];
  }

  it("says by how much, in the person's language, and offers no report", () => {
    const toast = show(tooLong, "en-US");
    expect(toast.title).toBe("Not saved");
    expect(toast.description).toBe(
      "The agenda is 312 characters too long (4,312 of 4,000). Shorten it, then save again."
    );
    expect(toast.action).toBeUndefined();
    toasts.value = [];
    expect(String(show(tooLong, "fr").description).replace(/\s/g, " ")).toBe(
      "Ordre du jour : 312 caractères de trop (4 312 sur 4 000). Raccourcissez le texte, puis enregistrez à nouveau."
    );
  });

  it("counts a list over its limit", () => {
    const tooMany = {
      status: 422,
      body: { code: "too_many_items", field: "skills", size: 51, limit: 50 },
    };
    expect(show(tooMany, "en-US").description).toBe(
      "The list of skills has 51 items; the limit is 50. Remove some, then save again."
    );
    toasts.value = [];
    const unknown = { ...tooMany, body: { ...tooMany.body, field: "x" } };
    expect(show(unknown, "fr").description).toContain("Liste : 51 éléments");
  });

  it("says the limit of a number", () => {
    const tooFar = {
      status: 422,
      body: { code: "too_large", field: "expiresAt", size: 400, limit: 365 },
    };
    expect(show(tooFar, "en-US").description).toBe(
      "The number of days before expiry is 400; the limit is 365. Give less, then save again."
    );
    toasts.value = [];
    expect(String(show(tooFar, "fr").description).replace(/\s/g, " ")).toBe(
      "Nombre de jours avant l'expiration : 400, la limite est de 365. Réduisez, puis enregistrez à nouveau."
    );
  });

  it.each([
    [65_536, "64 kB", "64 ko"],
    [100_000, "100 kB", "100 ko"],
    [1_048_576, "1 MB", "1 Mo"],
    [6_000_000, "6 MB", "6 Mo"],
    [16_777_216, "16 MB", "16 Mo"],
  ])("writes a limit of %i bytes as a size", (limit, enSize, frSize) => {
    const error = { status: 413, body: { code: "request_too_large", limit } };
    expect(show(error, "en-US").description).toContain(`than ${enSize}.`);
    toasts.value = [];
    expect(String(show(error, "fr").description).replace(/\s/g, " ")).toContain(
      `dépasse ${frSize}.`
    );
  });

  it("names an unknown field plainly, and explains the other refusals", () => {
    expect(
      show({ ...tooLong, body: { ...tooLong.body, field: "x" } }, "en-US")
        .description
    ).toContain("This text is 312 characters too long");
    toasts.value = [];
    expect(
      show(
        { status: 413, body: { code: "request_too_large", limit: 6_000_000 } },
        "en-US"
      ).description
    ).toContain("larger than 6 MB");
    toasts.value = [];
    expect(
      show({ status: 422, body: { code: "invalid_text" } }, "en-US").description
    ).toContain("hidden character");
  });
});
