import { useI18n } from "vue-i18n";
import { useToast } from "../ui/toast";
import { useErrors } from "./useErrors";

// One Undo on screen at a time, across the whole app.
let current: string | undefined;

/**
 * Offers to take back what the person just did. Pass `deadline` only when the
 * server acts at that moment (an invitation leaves): it is then the time left,
 * in ms, drawn as a countdown.
 */
export function useUndoToast() {
  const { t } = useI18n();
  const { toast, dismiss } = useToast();
  const { handleError } = useErrors();

  function offerUndo(
    title: string,
    undo: () => Promise<unknown>,
    { deadline }: { deadline?: number } = {}
  ) {
    if (current) dismiss(current);
    const id: string = toast({
      title,
      undo: true,
      deadline,
      action: {
        label: t("actions.undo"),
        onClick: async () => {
          dismiss(id);
          if (current === id) current = undefined;
          try {
            await undo();
          } catch (e) {
            handleError(e);
          }
        },
      },
    });
    current = id;
  }

  return { offerUndo };
}
