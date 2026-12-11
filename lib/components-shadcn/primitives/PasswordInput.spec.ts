import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import auth from "../i18n/en-US/auth";
import PasswordInput from "./PasswordInput.vue";

// office#693: the reveal button had no name, a 16 px target and tabindex -1.
describe("PasswordInput reveal button", () => {
  it("is named, reachable by Tab and says whether the password shows", async () => {
    const w = mount(PasswordInput, {
      props: { modelValue: "secret" },
      global: {
        plugins: [
          createI18n({
            legacy: false,
            locale: "en-US",
            messages: { "en-US": { auth } },
          }),
        ],
      },
    });
    const btn = w.get("button");
    expect(btn.attributes("tabindex")).toBeUndefined();
    expect(btn.attributes("aria-label")).toBe("Show password");
    expect(btn.attributes("aria-pressed")).toBe("false");
    expect(btn.classes()).toEqual(expect.arrayContaining(["h-7", "w-7"]));
    await btn.trigger("click");
    expect(btn.attributes("aria-label")).toBe("Hide password");
    expect(btn.attributes("aria-pressed")).toBe("true");
  });
});
