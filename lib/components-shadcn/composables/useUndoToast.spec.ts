// @vitest-environment happy-dom
import { defineComponent } from "vue";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createI18n } from "vue-i18n";
import { useToast } from "../ui/toast";
import { useUndoToast } from "./useUndoToast";

const { toasts, dismiss } = useToast();

function setup() {
  let api!: ReturnType<typeof useUndoToast>;
  mount(
    defineComponent({
      setup: () => ((api = useUndoToast()), () => null),
    }),
    {
      global: {
        plugins: [
          createI18n({
            legacy: false,
            locale: "en",
            missingWarn: false,
            fallbackWarn: false,
            messages: { en: { actions: { undo: "Undo" } } },
          }),
        ],
      },
    }
  );
  return api.offerUndo;
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  for (const t of [...toasts.value]) dismiss(t.id);
  vi.useRealTimers();
});

it("offers Undo for 30 s, and one at a time", () => {
  const offerUndo = setup();
  offerUndo("First", async () => {});
  offerUndo("Second", async () => {});
  expect(toasts.value.map((t) => t.title)).toEqual(["Second"]);
  expect(toasts.value[0].action?.label).toBe("Undo");
  vi.advanceTimersByTime(29_999);
  expect(toasts.value).toHaveLength(1);
  vi.advanceTimersByTime(1);
  expect(toasts.value).toHaveLength(0);
});

it("closes when used, and says why an Undo failed", async () => {
  const offerUndo = setup();
  offerUndo("Deleted", () => Promise.reject(new Error("gone already")));
  toasts.value[0].action!.onClick();
  await flushPromises();
  expect(toasts.value).toHaveLength(1);
  expect(toasts.value[0]).toMatchObject({
    description: "gone already",
    variant: "fault",
  });
});

it("passes a deadline on", () => {
  setup()("Sent", async () => {}, { deadline: 10_000 });
  expect(toasts.value[0].deadline).toBe(10_000);
});
