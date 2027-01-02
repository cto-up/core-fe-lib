import { ref } from "vue";

// "warning" is for a state the user can act on — a refusal that is expected and
// reversible. "fault" is for what broke on our side: serious, but not the solid
// fill of "destructive", which is reserved for a consequence the user caused and
// cannot undo. None of the three is red: red belongs to the button that is about
// to destroy something, and a red toast for every guard trains people to ignore
// red.
export type ToastVariant = "default" | "destructive" | "warning" | "fault";

/** An affordance rendered inside the toast, e.g. "Report this problem". */
export interface ToastAction {
  label: string;
  onClick: () => void;
}

/** How long a notification stays is decided here, from what it says: a caller
 *  cannot pass a time (office#1498). */
export interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  action?: ToastAction;
  /** A neutral notification that must wait for the person. `warning`, `fault`
   *  and `destructive` always do. */
  stays?: boolean;
  /** Set by `useUndoToast`: takes back what the person just did. */
  undo?: boolean;
  /** Set by `useUndoToast`: in this many ms the server acts, whatever the
   *  pointer does, so the timer never pauses. */
  deadline?: number;
  /** One notification per key: a repeat replaces the one on screen, shown anew.
   *  Without a key, two with the same variant and words are the same. */
  dedupeKey?: string;
  /** Short error id shown as a copyable chip, e.g. `ERR-8F3A21C0`. */
  reference?: string;
  /** How many times it was shown: a repeat is drawn and read aloud again. */
  shown: number;
}

export type ToastOptions = Omit<Toast, "id" | "shown">;

const MS_PER_CHARACTER = 80;
const SHORTEST_MS = 5_000;
const LONGEST_MS = 10_000;
const ACTION_MS = 10_000;
const UNDO_MS = 30_000;
export const MAX_TOASTS = 3;

/** How long a notification stays, in ms; null until the person closes it. */
export function toastLifetime(o: ToastOptions): number | null {
  if (o.deadline) return o.deadline;
  if (o.undo) return UNDO_MS;
  if (o.stays || (o.variant && o.variant !== "default")) return null;
  if (o.action) return ACTION_MS;
  const length = (o.title?.length ?? 0) + (o.description?.length ?? 0);
  return Math.min(LONGEST_MS, Math.max(SHORTEST_MS, length * MS_PER_CHARACTER));
}

interface Timer {
  left: number;
  pausable: boolean;
  startedAt?: number;
  handle?: ReturnType<typeof setTimeout>;
}

const toasts = ref<Toast[]>([]);
const timers = new Map<string, Timer>();
/** What stops the timers now: a pointer or the focus on a toast, a hidden tab. */
const holds = new Set<string>();
let toastIdCounter = 0;

function run(id: string) {
  const timer = timers.get(id);
  if (!timer || timer.handle || (timer.pausable && holds.size)) return;
  timer.startedAt = Date.now();
  timer.handle = setTimeout(() => dismiss(id), timer.left);
}

function stop(timer: Timer) {
  if (!timer.handle) return;
  clearTimeout(timer.handle);
  timer.handle = undefined;
  timer.left = Math.max(0, timer.left - (Date.now() - timer.startedAt!));
}

function start(toast: Toast) {
  const old = timers.get(toast.id);
  if (old) stop(old);
  timers.delete(toast.id);
  const left = toastLifetime(toast);
  if (left === null) return;
  timers.set(toast.id, { left, pausable: !toast.deadline });
  run(toast.id);
}

/** Stops the timers until `resumeToasts` is called with the same reason. */
export function pauseToasts(reason: string) {
  holds.add(reason);
  for (const timer of timers.values()) if (timer.pausable) stop(timer);
}

export function resumeToasts(reason: string) {
  holds.delete(reason);
  for (const id of timers.keys()) run(id);
}

function dismiss(id: string) {
  const timer = timers.get(id);
  if (timer) stop(timer);
  timers.delete(id);
  const index = toasts.value.findIndex((t) => t.id === id);
  if (index !== -1) toasts.value.splice(index, 1);
}

const same = (a: ToastOptions, b: ToastOptions) =>
  a.dedupeKey || b.dedupeKey
    ? a.dedupeKey === b.dedupeKey
    : !a.undo &&
      !b.undo &&
      a.variant === b.variant &&
      a.title === b.title &&
      a.description === b.description;

/** Over the maximum, the oldest that would close by itself goes first. One that
 *  waits for the person, or an Undo, is never dropped. */
function makeRoom(newest: string) {
  if (toasts.value.length <= MAX_TOASTS) return;
  const spare = toasts.value.find(
    (t) => t.id !== newest && timers.has(t.id) && !t.undo
  );
  if (spare) dismiss(spare.id);
}

function toast(options: ToastOptions): string {
  const existing = toasts.value.find((t) => same(t, options));
  const id = existing?.id ?? `toast-${++toastIdCounter}`;
  const next: Toast = { ...options, id, shown: (existing?.shown ?? 0) + 1 };
  if (existing) toasts.value.splice(toasts.value.indexOf(existing), 1);
  toasts.value.push(next);
  start(next);
  makeRoom(id);
  return id;
}

export function useToast() {
  return { toast, toasts, dismiss };
}
