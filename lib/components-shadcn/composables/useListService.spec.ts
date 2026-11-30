import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount, flushPromises } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import useListService, { type Pagination } from "./useListService";

function goOnline(value: boolean) {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(value);
  window.dispatchEvent(new Event(value ? "online" : "offline"));
}

async function mountList() {
  const listService = vi.fn().mockResolvedValue([{ id: "1" }]);
  let onRequest!: ReturnType<typeof useListService>["onRequest"];
  const pagination = ref<Pagination>({
    sortBy: "name",
    descending: false,
    page: 2,
    rowsPerPage: 10,
    rowsNumber: 0,
  });
  const Comp = defineComponent({
    setup() {
      ({ onRequest } = useListService({
        listService: { listService },
        rows: ref([]),
        pagination,
        loading: ref(false),
        filter: ref("ana"),
      }));
      return () => h("div");
    },
  });
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: "/", component: Comp }],
  });
  await router.push("/");
  mount(Comp, { global: { plugins: [router] } });
  return {
    listService,
    onRequest: () => onRequest({ pagination: pagination.value }),
  };
}

describe("useListService reload on reconnect (office#354)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("re-runs the last request with the same page, sort and filter when back online", async () => {
    const { listService, onRequest } = await mountList();
    goOnline(false);
    await onRequest();
    await flushPromises();
    expect(listService).toHaveBeenCalledTimes(1);
    goOnline(true);
    await nextTick();
    await flushPromises();
    expect(listService).toHaveBeenCalledTimes(2);
    expect(listService).toHaveBeenLastCalledWith(2, 10, "name", "asc", "ana");
  });

  it("does nothing on reconnect when no request was made", async () => {
    const { listService } = await mountList();
    goOnline(false);
    goOnline(true);
    await nextTick();
    await flushPromises();
    expect(listService).not.toHaveBeenCalled();
  });
});
