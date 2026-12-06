// @vitest-environment happy-dom
import { mount, flushPromises, type VueWrapper } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { afterEach, describe, expect, it, vi } from "vitest";
import MemberEraseDialog from "./MemberEraseDialog.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";

const i18n = createI18n({
  legacy: false,
  locale: "en-US",
  messages: { "en-US": enUS, fr },
});
const member = { id: "u-jean", name: "Jean", email: "jean@x.test" };

let wrapper: VueWrapper | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
});

const body = () => document.body;
const confirmButton = () =>
  body().querySelector<HTMLButtonElement>(
    '[data-testid="member-erase-confirm"]'
  )!;

async function mountDialog(props: Record<string, unknown> = {}) {
  wrapper = mount(MemberEraseDialog as never, {
    attachTo: document.body,
    props: { open: true, member, ...props },
    global: { plugins: [i18n] },
  });
  await flushPromises();
  return wrapper;
}

async function type(value: string) {
  const input = body().querySelector<HTMLInputElement>(
    '[data-testid="member-erase-typed"]'
  )!;
  input.value = value;
  input.dispatchEvent(new Event("input"));
  await flushPromises();
}

describe("MemberEraseDialog", () => {
  it("erases only once the member's email is typed", async () => {
    const erase = vi
      .spyOn(DefaultService, "eraseRemovedMemberFromSuperAdmin")
      .mockResolvedValue(undefined as never);
    const w = await mountDialog({ tenantId: "t-1" });

    expect(body().textContent).toContain(
      "Erase Jean's data in this organization?"
    );
    expect(confirmButton().disabled).toBe(true);

    await type("jean@x");
    expect(confirmButton().disabled).toBe(true);
    await type(" JEAN@x.test ");
    expect(confirmButton().disabled).toBe(false);

    confirmButton().click();
    await flushPromises();
    expect(erase).toHaveBeenCalledWith("t-1", "u-jean");
    expect(w.emitted("erased")).toHaveLength(1);
  });

  it("says why an active member is refused", async () => {
    vi.spyOn(DefaultService, "eraseRemovedMember").mockRejectedValue({
      status: 409,
      body: { reason: "member_still_active", message: "fallback" },
    });
    const w = await mountDialog();
    await type("jean@x.test");
    confirmButton().click();
    await flushPromises();

    expect(body().textContent).toContain(
      "Only a removed member can be erased. Remove Jean from the organization first."
    );
    expect(w.emitted("erased")).toBeUndefined();
  });
});
