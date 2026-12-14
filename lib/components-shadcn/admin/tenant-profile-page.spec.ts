// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createI18n } from "vue-i18n";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import TenantProfilePage from "./TenantProfilePage.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";

// office#862: an organisation created with a long name has it as display name,
// and must still be able to change its colours.
beforeEach(() => setActivePinia(createPinia()));
afterEach(() => vi.restoreAllMocks());

it("saves a display name that was already over 50 characters, not a longer one", async () => {
  const name = "a".repeat(128);
  vi.spyOn(DefaultService, "getTenantProfile").mockResolvedValue({
    displayName: name,
    lightColors: {},
    darkColors: {},
  } as never);
  const save = vi
    .spyOn(DefaultService, "updateTenantProfile")
    .mockResolvedValue(undefined as never);
  const i18n = createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": enUS },
  });
  const w = mount(TenantProfilePage, {
    global: {
      plugins: [i18n],
      stubs: { BColorPicker: true, PictureUploader: true },
    },
  });
  await flushPromises();
  await w.get("form").trigger("submit");
  await flushPromises();
  expect(save).toHaveBeenCalledTimes(1);

  (
    w.vm as unknown as { profile: { displayName: string } }
  ).profile.displayName = name + "a";
  await flushPromises();
  await w.get("form").trigger("submit");
  await flushPromises();
  expect(save).toHaveBeenCalledTimes(1);
});
