import { ref } from "vue";
import { serverMessageOf } from "../../utils/server-message";

export interface DialogOptions {
  message: string;
  title?: string;
  /** Defaults to the translated `actions.cancel`. */
  cancel?: string;
  /** Defaults to the translated `actions.confirm`; prefer a verb ("Remove"). */
  ok?: string;
  persistent?: boolean;
  /** The OK button destroys something: render it red (`destructive`). */
  destructive?: boolean;
  /**
   * What OK does. The dialog stays open until it is done; when it fails, the
   * dialog says why and the person can press OK again or cancel.
   */
  run?: () => Promise<unknown>;
  /** What OK says while `run` works ("Deleting…"). Defaults to `ok`. */
  running?: string;
  /** What to say when `run` fails ("Could not delete agent"), above the cause. */
  failed?: string;
}

interface DialogState extends DialogOptions {
  show: boolean;
  busy: boolean;
  /** Why `run` failed. */
  error: string;
}

const dialogState = ref<DialogState>({
  show: false,
  message: "",
  title: "",
  cancel: "",
  ok: "",
  persistent: false,
  destructive: false,
  busy: false,
  error: "",
});

let currentResolve: ((value: boolean) => void) | null = null;

const dialog = (options: DialogOptions): Promise<boolean> => {
  return new Promise((resolve) => {
    currentResolve = resolve;
    dialogState.value = {
      ...options,
      show: true,
      cancel: options.cancel || "",
      ok: options.ok || "",
      persistent: options.persistent || false,
      destructive: options.destructive || false,
      busy: false,
      error: "",
    };
  });
};

const close = (value: boolean) => {
  const resolve = currentResolve;
  currentResolve = null;
  dialogState.value.show = false;
  resolve?.(value);
};

const confirm = async () => {
  const state = dialogState.value;
  if (!currentResolve || state.busy) return;
  if (state.run) {
    state.busy = true;
    state.error = "";
    try {
      await state.run();
    } catch (e) {
      state.error =
        serverMessageOf(e) || (e as Error | undefined)?.message || String(e);
      return;
    } finally {
      state.busy = false;
    }
  }
  close(true);
};

const cancel = () => {
  if (currentResolve && !dialogState.value.busy) close(false);
};

export function useDialog() {
  return {
    dialog,
    confirmDialog: dialog,
    dialogState,
    confirm,
    cancel,
  };
}
