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
