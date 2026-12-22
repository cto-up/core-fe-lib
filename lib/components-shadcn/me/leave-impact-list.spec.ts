// @vitest-environment happy-dom
import { mount, flushPromises, type VueWrapper } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { afterEach, describe, expect, it, vi } from "vitest";
import CloseAccountDialog from "./CloseAccountDialog.vue";
import LeaveImpactList from "./LeaveImpactList.vue";
import { MeService } from "../../openapi/core/services/MeService";
import { LeaveImpact } from "../../openapi/core/models/LeaveImpact";
import type { LeaveDecision } from "../../openapi/core/models/LeaveDecision";
import type { LeaveTarget } from "../../openapi/core/models/LeaveTarget";
import enUS from "../i18n/en-US";
import fr from "../i18n/fr";

const i18n = createI18n({
  legacy: false,
  locale: "en-US",
  messages: { "en-US": enUS, fr },
});

const ben = { userId: "u-ben", name: "Ben Morel", suggested: true };
const ana = { userId: "u-ana", name: "Ana Lima" };
const key = "office.teamWork.t1";

function impact(targets?: LeaveTarget[]): LeaveImpact {
  return {
    key,
    severity: LeaveImpact.severity.DECISION,
    label: "Sales: 6 open cards",
    actions: ["transfer", "keep"],
    targets,
    keepNote: "the cards have no owner.",
  };
}
const previewOf = (targets?: LeaveTarget[]) => ({
  canLeaveNow: false,
  dormantUntil: "2027-03-21T12:00:00Z",
  impacts: [impact(targets)],
});

let wrapper: VueWrapper | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  vi.restoreAllMocks();
});

async function show(targets?: LeaveTarget[]) {
  const w = mount(LeaveImpactList, {
    attachTo: document.body,
    props: { preview: previewOf(targets), decisions: [], ready: false },
    global: { plugins: [i18n] },
  });
  wrapper = w;
  await flushPromises();
  return {
    w,
    answers: () => w.emitted("update:decisions")!.at(-1)![0] as LeaveDecision[],
    ready: () => (w.emitted("update:ready")?.at(-1)?.[0] as boolean) ?? false,
    checked: () =>
      w
        .findAll('[role="radio"]')
        .filter((r) => r.attributes("aria-checked") === "true")
        .map((r) => r.attributes("value")),
  };
}

const option = (id: string) =>
  document.body.querySelector<HTMLElement>(
    `[data-testid="leave-target-${id}"]`
  )!;

describe("LeaveImpactList with people to hand over to", () => {
  it("preselects the suggested person, by name", async () => {
    const { w, answers, ready, checked } = await show([ben, ana]);

    expect(ready()).toBe(true);
    expect(answers()).toEqual([
      { key, action: "transfer", targetUserId: "u-ben" },
    ]);
    expect(checked()).toEqual(["transfer"]);
    expect(w.find('[data-testid="leave-target"]').text()).toContain(
      "Ben Morel"
    );
    expect(w.text()).not.toContain("u-ben");
    expect(w.find("input[placeholder]").exists()).toBe(false);
    const group = w.find('[role="radiogroup"]');
    expect(
      document.getElementById(group.attributes("aria-labelledby")!)!.textContent
    ).toContain("Sales: 6 open cards");
  });

  it("sends the person picked in the list", async () => {
    const { w, answers } = await show([ben, ana]);
    await w.find('[data-testid="leave-target"]').trigger("click");
    await flushPromises();
    option("u-ana").click();
    await flushPromises();
    expect(answers()).toEqual([
      { key, action: "transfer", targetUserId: "u-ana" },
    ]);
  });

  it("says what leaving it costs, and sends no person", async () => {
    const { w, answers, checked } = await show([ben, ana]);
    expect(w.text()).toContain(
      "After March 21, 2027: the cards have no owner."
    );
    await w.find('[role="radio"][value="keep"]').trigger("click");
    expect(checked()).toEqual(["keep"]);
    expect(answers()).toEqual([
      { key, action: "keep", targetUserId: undefined },
    ]);
  });

  it("offers only to leave it when nobody can take it over", async () => {
    const { w, answers, ready } = await show([]);
    expect(w.find('[data-testid="leave-target"]').exists()).toBe(false);
    expect(ready()).toBe(true);
    expect(answers()[0].action).toBe("keep");
  });

  it("asks again, naming who cannot take it over any more", async () => {
    const { w, ready, checked } = await show([ben, ana]);
    await w.setProps({
      preview: previewOf([{ ...ana, suggested: true }]),
    });
    await flushPromises();
    expect(ready()).toBe(false);
    expect(checked()).toEqual([]);
    expect(w.find('[role="alert"]').text()).toContain(
      "Ben Morel cannot take this over any more"
    );
  });

  it("keeps the id field for a module that does not say who", async () => {
    const { w, ready } = await show(undefined);
    expect(ready()).toBe(false);
    expect(w.find('[role="radiogroup"]').exists()).toBe(false);
    await w.findAll("button")[0].trigger("click");
    await w.find("input").setValue("u-any");
    expect(ready()).toBe(true);
  });
});

describe("CloseAccountDialog", () => {
  it("sends who takes the work over", async () => {
    vi.spyOn(MeService, "getMyAccountClosurePreview").mockResolvedValue({
      tenants: [
        { tenantId: "t1", tenantName: "Acme", impacts: [impact([ben])] },
      ],
    } as never);
    const close = vi
      .spyOn(MeService, "scheduleMyAccountDeletion")
      .mockResolvedValue({} as never);
    wrapper = mount(CloseAccountDialog, {
      attachTo: document.body,
      props: { open: true, tenantCount: 1 },
      global: { plugins: [i18n] },
    });
    await flushPromises();
    expect(document.body.textContent).not.toContain("Leave unanswered");

    const email =
      document.body.querySelector<HTMLInputElement>("#confirm-email")!;
    email.value = "cleo@example.com";
    email.dispatchEvent(new Event("input"));
    await flushPromises();
    [...document.body.querySelectorAll("button")]
      .find((b) => b.textContent?.includes("Schedule deletion"))!
      .click();
    await flushPromises();
    expect(close).toHaveBeenCalledWith({
      confirmEmail: "cleo@example.com",
      decisions: [
        { tenantId: "t1", key, action: "transfer", targetUserId: "u-ben" },
      ],
    });
  });
});
