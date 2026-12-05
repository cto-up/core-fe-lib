<template>
  <p
    v-if="blocked"
    class="flex items-start gap-2 text-sm"
    role="note"
    data-testid="not-emailed"
  >
    <MailX class="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
    {{ $t("core.organizationEmail.notEmailed") }}
  </p>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { MailX } from "lucide-vue-next";
import { DefaultService } from "../../openapi/core/services/DefaultService";

/** Where a person sends: says when no email of that kind would leave (office#522). */
const props = defineProps<{ kind: string }>();

const blocked = ref(false);

onMounted(async () => {
  try {
    blocked.value = !(await DefaultService.canSendOrganizationEmail(props.kind))
      .canSend;
  } catch {
    // Saying nothing is better than a wrong warning.
  }
});
</script>
