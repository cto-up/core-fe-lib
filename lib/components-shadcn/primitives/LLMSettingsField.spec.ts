import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import LLMSettingsField from "./LLMSettingsField.vue";
import LLMSelect from "./LLMSelect.vue";
import {
  MAX_LLM_SETTINGS_CHARS,
  parseLLMSettings,
} from "../composables/configSchemaTypes";

const i18n = () =>
  createI18n({
    legacy: false,
    locale: "en-US",
    messages: {
      "en-US": {
        core: {
          tenantConfig: {
            settings: "Parameters",
            settingsHint: "hint",
            settingsInvalid: "invalid",
            settingsTooLong: "{size} over {limit}",
          },
        },
      },
    },
  });

const render = (modelValue: string) =>
  mount(LLMSettingsField, {
    props: { id: "f", modelValue },
    global: { plugins: [i18n()], stubs: { LLMSelect: true } },
  });
const box = (w: ReturnType<typeof render>) =>
  w.find<HTMLTextAreaElement>("[data-test=llm-settings-json]");
const last = (w: ReturnType<typeof render>) =>
  w.emitted("update:modelValue")?.at(-1);

describe("parseLLMSettings", () => {
  it("reads a plain key, the object, and never throws", () => {
    expect(parseLLMSettings("a/b")).toEqual({ llm: "a/b", settings: {} });
    expect(parseLLMSettings('{"llm":"a/b","settings":{"x":1}}')).toEqual({
      llm: "a/b",
      settings: { x: 1 },
    });
    expect(parseLLMSettings('{"llm":3,"settings":[1]}')).toEqual({
      llm: "",
      settings: {},
    });
    expect(parseLLMSettings(undefined)).toEqual({ llm: "", settings: {} });
  });
});

describe("LLMSettingsField", () => {
  it("keeps the parameters when the model changes", () => {
    const w = render('{"llm":"a/b","settings":{"x":1}}');
    expect(JSON.parse(box(w).element.value)).toEqual({ x: 1 });
    w.findComponent(LLMSelect).vm.$emit("update:modelValue", "c/d");
    expect(last(w)).toEqual(['{"llm":"c/d","settings":{"x":1}}']);
  });

  it("holds the form and the typed text while the JSON is wrong", async () => {
    const w = render("a/b");
    await box(w).setValue('{"x":');
    expect(w.emitted("update:modelValue")).toBeUndefined();
    expect(box(w).element.validationMessage).toBe("invalid");
    expect(box(w).element.value).toBe('{"x":');
    expect(w.find("[data-test=llm-settings-help]").text()).toBe("invalid");

    await box(w).setValue("[1]");
    expect(box(w).element.validationMessage).toBe("invalid");

    await box(w).setValue('{"x":2}');
    expect(box(w).element.validationMessage).toBe("");
    expect(last(w)).toEqual(['{"llm":"a/b","settings":{"x":2}}']);

    await box(w).setValue("");
    expect(last(w)).toEqual(['{"llm":"a/b","settings":{}}']);
  });

  it("takes parameters at the limit and refuses one character more", async () => {
    const w = render("a/b");
    const sized = (n: number) =>
      JSON.stringify({ x: "y".repeat(n - '{"x":""}'.length) });
    await box(w).setValue(sized(MAX_LLM_SETTINGS_CHARS));
    expect(box(w).element.validationMessage).toBe("");
    await box(w).setValue(sized(MAX_LLM_SETTINGS_CHARS + 1));
    expect(box(w).element.validationMessage).toBe("4001 over 4000");
    expect(w.emitted("update:modelValue")).toHaveLength(1);
  });
});
