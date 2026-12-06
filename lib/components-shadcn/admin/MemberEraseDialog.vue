<template>
  <Dialog :open="open" @update:open="(v: boolean) => emit('update:open', v)">
    <DialogContent class="sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>
          {{ t("core.user.dataRights.erase.title", { name: member.name }) }}
        </DialogTitle>
        <DialogDescription>
          {{ t("core.user.dataRights.erase.body", { name: member.name }) }}
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-2">
        <Label :for="confirmId">{{
          t("core.user.dataRights.erase.typeToConfirm", {
            email: member.email,
          })
        }}</Label>
        <Input
          :id="confirmId"
          v-model="typed"
          autocomplete="off"
          data-testid="member-erase-typed"
        />
      </div>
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
          :disabled="busy || !matches"
          data-testid="member-erase-confirm"
          @click="confirm"
        >
          <Loader2 v-if="busy" class="mr-2 h-4 w-4 animate-spin" />
          {{ t("core.user.dataRights.erase.confirm") }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script lang="ts" setup>
import { computed, ref, useId, watch } from "vue";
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
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import {
  memberDataRights,
  refusalText,
  type Member,
} from "./member-data-rights";

const props = defineProps<{
  open: boolean;
  member: Member & { email: string };
  tenantId?: string;
}>();
const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "erased"): void;
}>();

const { t } = useI18n();
const confirmId = useId();

const typed = ref("");
const busy = ref(false);
const error = ref("");

// Irreversible, so the admin types who it is rather than clicking through.
const matches = computed(
  () =>
    typed.value.trim().toLowerCase() === props.member.email.trim().toLowerCase()
);

async function confirm() {
  busy.value = true;
  error.value = "";
  try {
    await memberDataRights(props.tenantId).erase(props.member.id);
    emit("erased");
    emit("update:open", false);
  } catch (e) {
    error.value =
      refusalText(t, e, props.member.name) ??
      (e as { body?: { message?: string } })?.body?.message ??
      t("core.user.dataRights.erase.failed");
  } finally {
    busy.value = false;
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return;
    typed.value = "";
    error.value = "";
  },
  { immediate: true }
);
</script>
