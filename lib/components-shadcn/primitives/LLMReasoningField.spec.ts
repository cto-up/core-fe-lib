import { describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import LLMReasoningField from "./LLMReasoningField.vue";
import LLMSelect from "./LLMSelect.vue";

const i18n = () =>
  createI18n({
    legacy: false,
    locale: "en-US",
    messages: {
      "en-US": {
        core: {
          tenantConfig: {
            reasoning: "Reasoning",
            reasoningDefault: "Model default",
          },
        },
      },
    },
  });

function render(props: Record<string, unknown>) {
  return mount(LLMReasoningField, {
    props: { id: "f", ...props },
    global: { plugins: [i18n()], stubs: { LLMSelect: true } },
  });
}

const offOnly = async () => [
  { value: "default", label: "Model default" },
  { value: "off", label: "Off" },
];

describe("LLMReasoningField", () => {
  it("asks the levels of the stored model, and of the default when none is stored", async () => {
    const levels = vi.fn(offOnly);
    render({ modelValue: "custom:a/m", reasoningLevels: levels });
    await flushPromises();
    expect(levels).toHaveBeenCalledWith("custom:a/m");

    const levels2 = vi.fn(offOnly);
    render({
      modelValue: "",
      defaultLlm: "custom:spark/x",
      reasoningLevels: levels2,
    });
    await flushPromises();
    expect(levels2).toHaveBeenCalledWith("custom:spark/x");
  });

  it("leaves a plain stored model alone until someone changes it", async () => {
    const w = render({ modelValue: "custom:a/m", reasoningLevels: offOnly });
    await flushPromises();
    expect(w.emitted("update:modelValue")).toBeUndefined();
  });

  it("keeps a stored level the model takes, and drops one it no longer takes", async () => {
    const kept = render({
      modelValue: '{"llm":"custom:a/m","reasoning":"off"}',
      reasoningLevels: offOnly,
    });
    await flushPromises();
    expect(kept.emitted("update:modelValue")).toBeUndefined();

    const dropped = render({
      modelValue: '{"llm":"custom:a/m","reasoning":"high"}',
      reasoningLevels: offOnly,
    });
    await flushPromises();
    expect(dropped.emitted("update:modelValue")).toEqual([
      ['{"llm":"custom:a/m","reasoning":"default"}'],
    ]);
  });

  it("saves the object when the model changes", async () => {
    const w = render({ modelValue: "custom:a/m", reasoningLevels: offOnly });
    await flushPromises();
    w.findComponent(LLMSelect).vm.$emit("update:modelValue", "custom:b/n");
    expect(w.emitted("update:modelValue")?.at(-1)).toEqual([
      '{"llm":"custom:b/n","reasoning":"default"}',
    ]);
  });
});
