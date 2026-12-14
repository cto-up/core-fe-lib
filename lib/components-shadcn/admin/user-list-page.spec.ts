// @vitest-environment happy-dom
import { mount, flushPromises } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createMemoryHistory } from "vue-router";
import { createI18n } from "vue-i18n";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import UserListPage from "./UserListPage.vue";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import enUS from "../i18n/en-US";

const dialog = vi.fn();
vi.mock("../composables/useDialog", () => ({
  useDialog: () => ({ dialog: (o: unknown) => dialog(o) }),
}));

// office#520: an administrator's list tells an AI agent from a person.
describe("members list", () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => vi.restoreAllMocks());

  it("marks an AI agent and deletes it once confirmed", async () => {
    vi.spyOn(DefaultService, "listUsers").mockResolvedValue([
      { id: "ada", name: "Ada", email: "ada@x.test", roles: [] },
      { id: "bot", name: "Sales agents", email: "", roles: [], kind: "agent" },
    ] as never);
    const deleted = vi
      .spyOn(DefaultService, "deleteAgentUser")
      .mockResolvedValue(undefined as never);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/:p(.*)*", component: { render: () => null } }],
    });
    const i18n = createI18n({
      legacy: false,
      locale: "en-US",
      messages: { "en-US": enUS },
    });
    const w = mount(UserListPage, { global: { plugins: [router, i18n] } });
    await flushPromises();

    expect(w.get('[data-testid="user-row-ada"]').text()).not.toContain(
      "AI agent"
    );
    const agent = w.get('[data-testid="user-row-bot"]');
    expect(agent.text()).toContain("AI agent");
    expect(agent.text()).toContain("Active");

    dialog.mockResolvedValueOnce(false);
    await agent.get("button").trigger("click");
    await flushPromises();
    expect(deleted).not.toHaveBeenCalled();
    dialog.mockResolvedValueOnce(true);
    await agent.get("button").trigger("click");
    await flushPromises();
    expect(deleted).toHaveBeenCalledWith("bot");
  });
});
