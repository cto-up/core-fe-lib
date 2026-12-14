import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import JsonSchemaForm from "./JsonSchemaForm.vue";
import { withinSchemaLimits } from "./schemaLimits";

const i18n = (locale = "en-US") =>
  createI18n({ legacy: false, locale, messages: { "en-US": enUS, fr } });

const schema = {
  type: "object",
  properties: {
    tls: {
      type: "boolean",
      title: "Implicit TLS",
      default: true,
      description: "On for port 993.",
    },
  },
};

function mountForm(config: Record<string, unknown>) {
  return mount(JsonSchemaForm, {
    props: { schema, modelValue: { config, secretRefs: {} } },
    global: { plugins: [i18n()] },
  });
}

const checkbox = (w: ReturnType<typeof mountForm>) =>
  w.find<HTMLInputElement>("#jsf-tls").element;

describe("JsonSchemaForm boolean field", () => {
  // A saved tls:true read back as unchecked, and Save then wrote false.
  it("shows a saved true as checked", () => {
    expect(checkbox(mountForm({ tls: true })).checked).toBe(true);
  });

  it("shows a saved false as unchecked, even when the default is true", () => {
    expect(checkbox(mountForm({ tls: false })).checked).toBe(false);
  });

  it("shows the schema default when the field is unset", () => {
    expect(checkbox(mountForm({})).checked).toBe(true);
  });

  it("prints the description once", () => {
    const w = mountForm({ tls: true });
    expect(w.text().split("On for port 993.").length - 1).toBe(1);
  });
});

// office#866: the form says the limits of the schema and keeps what was typed.
describe("JsonSchemaForm limits", () => {
  const limited = {
    type: "object",
    properties: {
      note: { type: "string", maxLength: 200 },
      token: { type: "string", maxLength: 10 },
      port: { type: "integer", minimum: 1, maximum: 65535 },
      retries: { type: "integer", minimum: 0 },
      share: { type: "number", maximum: 100 },
      tags: { type: "array", items: { type: "string" }, maxItems: 2 },
      free: { type: "string" },
    },
  };
  const form = (
    config: Record<string, unknown>,
    secretRefs: Record<string, string> = {},
    locale?: string
  ) =>
    mount(JsonSchemaForm, {
      props: {
        schema: limited,
        secretFields: ["token"],
        modelValue: { config, secretRefs },
      },
      global: { plugins: [i18n(locale)] },
    });
  const said = (w: ReturnType<typeof form>) => w.text().replace(/\s+/g, " ");
  const red = (w: ReturnType<typeof form>) =>
    w
      .findAll("p.text-error")
      .map((p) => p.text().replace(/\s+/g, " "))
      .join("|");

  it("says how much is left, and keeps a text that is too long", async () => {
    expect(said(form({ note: "a".repeat(180) }))).toContain(
      "20 characters left"
    );
    const w = form({});
    await w.get("#jsf-note").setValue("a".repeat(201));
    const [value] = w.emitted("update:modelValue")!.at(-1) as [
      { config: { note: string } },
    ];
    expect(value.config.note).toHaveLength(201);
    expect(red(form(value.config))).toBe(
      "1 character too many: the limit is 200"
    );
    expect(red(form(value.config, {}, "fr"))).toBe(
      "1 caractère de trop : la limite est de 200"
    );
  });

  it("limits a secret typed in the form", () => {
    expect(red(form({}, { token: "a".repeat(12) }))).toBe(
      "2 characters too many: the limit is 10"
    );
  });

  it("says the range of a number, in red outside it", () => {
    const w = form({ port: 80, retries: 3, share: 10 });
    expect(said(w)).toContain("From 1 to 65,535");
    expect(said(w)).toContain("0 or more");
    expect(said(w)).toContain("100 or less");
    expect(red(w)).toBe("");
    expect(red(form({ port: 0 }))).toBe("From 1 to 65,535");
    expect(red(form({ port: 70000 }, {}, "fr"))).toBe("De 1 à 65 535");
  });

  it("says how many entries a list takes, in red past it", () => {
    expect(said(form({ tags: ["a", "b"] }))).toContain("2 entries at most");
    expect(red(form({ tags: ["a", "b", "c"] }))).toBe("2 entries at most");
    expect(red(form({ tags: ["a", "b", "c"] }, {}, "fr"))).toBe(
      "2 éléments au plus"
    );
  });

  it("tells the screen whether the form may be sent", () => {
    const ok = {
      note: "😀".repeat(200),
      port: 65535,
      retries: 0,
      tags: ["a", "b"],
      free: "a".repeat(9000),
    };
    expect(withinSchemaLimits(limited, ok)).toBe(true);
    expect(withinSchemaLimits(limited, { port: null, note: undefined })).toBe(
      true
    );
    expect(withinSchemaLimits(null, ok)).toBe(true);
    for (const over of [
      { note: "a".repeat(201) },
      { port: 65536 },
      { retries: -1 },
      { tags: ["a", "b", "c"] },
    ])
      expect(withinSchemaLimits(limited, { ...ok, ...over })).toBe(false);
  });
});
