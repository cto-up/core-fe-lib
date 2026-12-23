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

  // office#961: the host says where an agent's row leads; without it the
  // row stays inert.
  it("opens an AI agent's page where the host says, a person's edit page as before", async () => {
    vi.spyOn(DefaultService, "listUsers").mockResolvedValue([
      { id: "ada", name: "Ada", email: "ada@x.test", roles: [] },
      { id: "bot", name: "Sales agents", email: "", roles: [], kind: "agent" },
    ] as never);
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: "/users/:id",
          name: "edit-user",
          component: { render: () => null },
        },
        { path: "/:p(.*)*", component: { render: () => null } },
      ],
    });
    const i18n = createI18n({
      legacy: false,
      locale: "en-US",
      messages: { "en-US": enUS },
    });
    const open = async (props: object) => {
      const w = mount(UserListPage, {
        props,
        global: { plugins: [router, i18n] },
      });
      await flushPromises();
      return w;
    };

    let w = await open({});
    await w.get('[data-testid="user-row-bot"]').trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.path).not.toContain("agents");
    w.unmount();

    w = await open({
      agentRoute: (id: string) => ({
        path: "/office/agents",
        query: { agent: id },
      }),
    });
    await w.get('[data-testid="user-row-bot"]').get("td").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.path).toBe("/office/agents");
    expect(router.currentRoute.value.query.agent).toBe("bot");

    await w.get('[data-testid="user-row-ada"]').get("td").trigger("click");
    await flushPromises();
    expect(router.currentRoute.value.name).toBe("edit-user");
    expect(router.currentRoute.value.params.id).toBe("ada");
  });
});
