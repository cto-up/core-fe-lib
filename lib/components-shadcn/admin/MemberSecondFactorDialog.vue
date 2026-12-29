<template>
  <Dialog :open="open" @update:open="(v: boolean) => emit('update:open', v)">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>
          {{
            t("core.user.dataRights.secondFactor.title", { name: member.name })
          }}
        </DialogTitle>
        <DialogDescription>
          {{
            t("core.user.dataRights.secondFactor.body", { name: member.name })
          }}
        </DialogDescription>
      </DialogHeader>

      <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>

      <DialogFooter>
        <Button
          variant="outline"
          :disabled="busy"
          @click="emit('update:open', false)"
        >
          {{ t("actions.cancel") }}
        </Button>
        <Button
          variant="destructive"
          :disabled="busy"
          data-testid="member-second-factor-confirm"
          @click="confirm"
        >
          <Loader2 v-if="busy" class="mr-2 h-4 w-4 animate-spin" />
          {{ t("core.user.dataRights.secondFactor.confirm") }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { Loader2 } from "lucide-vue-next";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import {
  memberDataRights,
  refusalText,
  type Member,
} from "./member-data-rights";

const props = defineProps<{
  open: boolean;
  member: Member;
  tenantId?: string;
}>();
const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "reset"): void;
}>();

const { t } = useI18n();

const busy = ref(false);
const error = ref("");

async function confirm() {
  busy.value = true;
  error.value = "";
  try {
    await memberDataRights(props.tenantId).resetSecondFactor(props.member.id);
    emit("reset");
    emit("update:open", false);
  } catch (e) {
    error.value =
      refusalText(t, e, props.member.name) ??
      (e as { body?: { message?: string } })?.body?.message ??
      t("core.user.dataRights.secondFactor.failed");
  } finally {
    busy.value = false;
  }
}
</script>
