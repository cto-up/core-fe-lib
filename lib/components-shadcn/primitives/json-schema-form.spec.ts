import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";
import JsonSchemaForm, { type JsonSchemaFormValue } from "./JsonSchemaForm.vue";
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

// office#1265: what a form asking a person several facts needs.
describe("JsonSchemaForm date, long text, options and errors", () => {
  const asked = {
    type: "object",
    required: ["start"],
    properties: {
      start: { type: "string", format: "date" },
      note: { type: "string", format: "long-text", maxLength: 5 },
      plan: { type: "string", format: "options", enum: ["Basic", "Pro"] },
      extras: {
        type: "array",
        format: "options",
        items: { type: "string", enum: ["A", "B"] },
      },
      size: { type: "string", enum: ["S", "M"] },
    },
  };
  const mountAsked = (
    config: Record<string, unknown>,
    errors?: Record<string, string>
  ) =>
    mount(JsonSchemaForm, {
      props: {
        schema: asked,
        modelValue: { config, secretRefs: {} },
        errors,
        idPrefix: "q1",
      },
      global: { plugins: [i18n()] },
    });
  const last = (w: ReturnType<typeof mountAsked>) =>
    (w.emitted("update:modelValue")!.at(-1)![0] as { config: unknown }).config;

  it("sends a date as year-month-day and a long text whole", async () => {
    const w = mountAsked({});
    expect(w.get("#q1-start").attributes("type")).toBe("date");
    await w.get("#q1-start").setValue("2027-01-15");
    expect(last(w)).toEqual({ start: "2027-01-15" });
    await w.get("textarea#q1-note").setValue("too long");
    expect(last(w)).toEqual({ note: "too long" });
  });

  it("lists every option, one answer or several", async () => {
    const w = mountAsked({ extras: ["A"] });
    await w.findAll("#q1-plan input[type=radio]")[1].trigger("change");
    expect(last(w)).toEqual({ extras: ["A"], plan: "Pro" });
    const boxes = w.findAll("#q1-extras input[type=checkbox]");
    await boxes[1].trigger("change");
    expect(last(w)).toEqual({ extras: ["A", "B"] });
    await boxes[0].trigger("change");
    expect(last(w)).toEqual({ extras: [] });
  });

  it("lets an optional choice be taken back", async () => {
    const w = mountAsked({ size: "M" });
    await w.get("#q1-size").setValue("");
    expect(last(w)).toEqual({ size: undefined });
  });

  it("says what is wrong under the field, and ties the two together", () => {
    const w = mountAsked({}, { start: "Start is required" });
    expect(w.get("#q1-start-error").text()).toBe("Start is required");
    const input = w.get("#q1-start").attributes();
    expect(input["aria-invalid"]).toBe("true");
    expect(input["aria-describedby"]).toBe("q1-start-error");
    expect(w.find("#q1-note-error").exists()).toBe(false);
  });
});

describe("JsonSchemaForm slider", () => {
  const scale = {
    type: "object",
    required: ["formal"],
    properties: {
      formal: {
        type: "number",
        format: "slider",
        title: "How formal?",
        minimum: 1,
        maximum: 5,
        examples: ["Pick a value"],
      },
    },
  };
  const slider = (config: Record<string, unknown>, schema = scale) =>
    mount(JsonSchemaForm, {
      props: { schema, modelValue: { config, secretRefs: {} } },
      global: { plugins: [i18n()] },
    });
  const last = (w: ReturnType<typeof slider>) =>
    w.emitted<[JsonSchemaFormValue]>("update:modelValue")?.at(-1)?.[0].config;

  it("has no value until it is moved", async () => {
    const w = slider({});
    expect(w.get("[data-test=slider-value]").text()).toBe("Pick a value");
    expect(last(w)).toBeUndefined();
    await w.get("[role=slider]").trigger("keydown", { key: "ArrowRight" });
    expect(last(w)).toEqual({ formal: 2 });
  });

  it("shows its value beside it", () => {
    const w = slider({ formal: 4 });
    expect(w.get("[data-test=slider-value]").text()).toBe("4");
    expect(w.get("[role=slider]").attributes("aria-label")).toBe("How formal?");
  });

  it("is a plain number field without both bounds", () => {
    const open = { ...scale.properties.formal, maximum: undefined };
    const w = slider({}, { ...scale, properties: { formal: open } } as never);
    expect(w.find("[role=slider]").exists()).toBe(false);
    expect(w.find("input[type=number]").exists()).toBe(true);
  });
});
