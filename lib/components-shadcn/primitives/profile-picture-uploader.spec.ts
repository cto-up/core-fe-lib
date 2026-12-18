import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createI18n } from "vue-i18n";
import enUS from "../i18n/en-US";
import ProfilePictureUploader from "./ProfilePictureUploader.vue";

const i18n = createI18n({
  legacy: false,
  locale: "en-US",
  messages: { "en-US": enUS },
});
const render = (removable?: boolean) =>
  mount(ProfilePictureUploader, {
    props: { postEndPoint: "/up", getEndPoint: "/picture", removable },
    global: { plugins: [i18n] },
  });
const REMOVE = '[data-test="uploader-remove"]';

describe("ProfilePictureUploader", () => {
  it("offers Remove on the picture shown, only where the caller can remove", async () => {
    expect(render().find(REMOVE).exists()).toBe(false);
    const w = render(true);
    await w.vm.$nextTick();
    expect(w.get("img").attributes("src")).toBe("/picture");
    await w.get(REMOVE).trigger("click");
    expect(w.emitted("removed")).toHaveLength(1);
    expect(w.find("img").exists()).toBe(false);
    expect(w.find(REMOVE).exists()).toBe(false);
  });

  it("offers no Remove when there is no picture", async () => {
    const w = render(true);
    await w.vm.$nextTick();
    await w.get("img").trigger("error");
    expect(w.find(REMOVE).exists()).toBe(false);
  });
});
