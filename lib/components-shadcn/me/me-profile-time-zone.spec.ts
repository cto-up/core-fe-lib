// @vitest-environment happy-dom
import { flushPromises, mount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createI18n } from "vue-i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MeProfilePage from "./MeProfilePage.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import { MeService } from "../../openapi/core/services/MeService";
import type { UserProfileSchema } from "../../openapi/core/models/UserProfileSchema";
import type { MeTimeZone } from "../../openapi/core/models/MeTimeZone";
import enUS from "../i18n/en-US";

async function mountWith(profile: Partial<UserProfileSchema>) {
  vi.spyOn(DefaultService, "getMeProfile").mockResolvedValue({
    name: "Ada",
    ...profile,
  } as never);
  const i18n = createI18n({
    legacy: false,
    locale: "en-US",
    messages: { "en-US": enUS },
  });
  const wrapper = mount(MeProfilePage, {
    attachTo: document.body,
    global: { plugins: [i18n], stubs: { BUploader: true } },
  });
  await flushPromises();
  return wrapper;
}

const zoneText = (w: Awaited<ReturnType<typeof mountWith>>) =>
  w.find('[data-test="time-zone"]').text();

async function pick(w: Awaited<ReturnType<typeof mountWith>>, label: string) {
  await w.find('[data-test="time-zone-change"]').trigger("click");
  await flushPromises();
  const item = [...document.body.querySelectorAll('[role="option"]')].find(
    (el) => el.textContent?.trim() === label
  ) as HTMLElement | undefined;
  expect(item, `option ${label}`).toBeTruthy();
  item!.click();
  await flushPromises();
}

describe("MeProfilePage time zone", () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it("shows a detected zone as Automatic", async () => {
    const w = await mountWith({
      timeZone: "Europe/Paris",
      timeZoneAutomatic: true,
    });
    expect(zoneText(w)).toBe("Automatic · Europe/Paris");
  });

  it("treats a profile without the flag as Automatic", async () => {
    expect(zoneText(await mountWith({}))).toBe("Automatic");
  });

  it("shows a picked zone alone", async () => {
    const w = await mountWith({
      timeZone: "Asia/Tokyo",
      timeZoneAutomatic: false,
    });
    expect(zoneText(w)).toBe("Asia/Tokyo");
  });

  it("picks a zone from the list", async () => {
    const update = vi
      .spyOn(MeService, "updateMeTimeZone")
      .mockResolvedValue({ timeZone: "Asia/Tokyo", automatic: false } as never);
    const w = await mountWith({
      timeZone: "Europe/Paris",
      timeZoneAutomatic: true,
    });

    await pick(w, "Asia/Tokyo");

    expect(update).toHaveBeenCalledWith({
      timeZone: "Asia/Tokyo",
      automatic: false,
    } satisfies MeTimeZone);
    expect(zoneText(w)).toBe("Asia/Tokyo");
  });

  it("picks Automatic with the browser's zone", async () => {
    const browser = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const update = vi
      .spyOn(MeService, "updateMeTimeZone")
      .mockResolvedValue({ timeZone: browser, automatic: true } as never);
    const w = await mountWith({
      timeZone: "Asia/Tokyo",
      timeZoneAutomatic: false,
    });

    await pick(w, "Automatic");

    expect(update).toHaveBeenCalledWith({ timeZone: browser, automatic: true });
    expect(zoneText(w)).toBe(`Automatic · ${browser}`);
  });
});
