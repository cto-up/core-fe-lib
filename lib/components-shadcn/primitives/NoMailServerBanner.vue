<template>
  <div
    v-if="status?.serverMissing"
    role="status"
    class="flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 border-b border-warning/30 bg-warning/10 px-4 py-2 text-sm text-foreground"
    data-testid="no-mail-server-banner"
  >
    <MailX class="h-4 w-4 shrink-0" aria-hidden="true" />
    <span>{{ $t("core.organizationEmail.banner.missing") }}</span>
    <span v-if="status.notSent && status.since" class="font-mono text-xs">
      {{
        $t(
          "core.organizationEmail.banner.notSent",
          { n: status.notSent, since: sinceDay },
          status.notSent
        )
      }}
    </span>
    <RouterLink
      to="/admin/organization-email"
      class="font-medium underline underline-offset-4"
    >
      {{ $t("core.organizationEmail.banner.add") }}
    </RouterLink>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { MailX } from "lucide-vue-next";
import { useUserStore } from "../../stores/user-store";
import { Role } from "../../openapi/core/models/Role";
import { DefaultService } from "../../openapi/core/services/DefaultService";

/**
 * On every admin page: the platform requires the organization's own mail
 * server and it has none (office#524).
 */
type Status = Awaited<
  ReturnType<typeof DefaultService.getOrganizationEmailStatus>
>;

const route = useRoute();
const { locale } = useI18n();
const userStore = useUserStore();
const status = ref<Status | null>(null);

const sinceDay = computed(() =>
  status.value?.since
    ? new Date(status.value.since).toLocaleDateString(locale.value, {
        day: "numeric",
        month: "long",
      })
    : ""
);

watch(
  () => route.path,
  async (path) => {
    if (
      !path.startsWith("/admin") ||
      !userStore.hasPrivilege(Role.CUSTOMER_ADMIN)
    ) {
      status.value = null;
      return;
    }
    try {
      status.value = await DefaultService.getOrganizationEmailStatus();
    } catch {
      status.value = null;
    }
  },
  { immediate: true }
);
</script>
