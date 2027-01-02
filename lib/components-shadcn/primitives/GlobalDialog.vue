<template>
  <AlertDialog :open="dialogState.show">
    <AlertDialogContent
      @escape-key-down="dismiss"
      @pointer-down-outside="dismiss"
    >
      <AlertDialogHeader>
        <AlertDialogTitle
          v-if="dialogState.title"
          class="[overflow-wrap:anywhere]"
        >
          {{ dialogState.title }}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {{ dialogState.message }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <div
        v-if="dialogState.error"
        role="alert"
        class="text-sm text-error [overflow-wrap:anywhere]"
      >
        <p v-if="dialogState.failed" class="font-medium">
          {{ dialogState.failed }}
        </p>
        <p>{{ dialogState.error }}</p>
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel
          :disabled="dialogState.busy"
          @click.stop.prevent="cancel"
        >
          {{ dialogState.cancel || t("actions.cancel") }}
        </AlertDialogCancel>
        <AlertDialogAction
          :variant="dialogState.destructive ? 'destructive' : 'default'"
          :disabled="dialogState.busy"
          :aria-busy="dialogState.busy"
          @click.stop.prevent="confirm"
        >
          <Loader2
            v-if="dialogState.busy"
            class="mr-2 h-4 w-4 animate-spin"
            aria-hidden="true"
          />
          {{
            (dialogState.busy && dialogState.running) ||
            dialogState.ok ||
            t("actions.confirm")
          }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script lang="ts" setup>
import { Loader2 } from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import { useDialog } from "../composables/useDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";

const { t } = useI18n();
const { dialogState, confirm, cancel } = useDialog();

const dismiss = (event: Event) => {
  if (dialogState.value.persistent || dialogState.value.busy) {
    event.preventDefault();
  } else {
    cancel();
  }
};
</script>
