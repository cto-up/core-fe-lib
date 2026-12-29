<template>
  <div class="security-settings-page max-w-4xl mx-auto p-6">
    <div class="mb-8">
      <h1 class="text-3xl font-bold mb-2">
        {{ t("auth.securitySettings.title") }}
      </h1>
      <p class="text-muted-foreground">
        {{ t("auth.securitySettings.subtitle") }}
      </p>
      <p v-if="email" class="mt-2 text-sm break-words">
        {{ t("auth.securitySettings.signedInAs", { email }) }}
      </p>
    </div>

    <div
      v-if="isOtherAccount"
      role="alert"
      class="space-y-4 rounded-lg border border-warning/50 bg-warning/10 p-4"
    >
      <h2 class="font-semibold">
        {{ t("auth.securitySettings.otherAccount.title") }}
      </h2>
      <p class="text-sm">
        {{ t("auth.securitySettings.otherAccount.message") }}
      </p>
      <Button
        data-test="switch-account"
        :disabled="switching"
        @click="switchAccount"
      >
        {{ t("auth.securitySettings.otherAccount.switch") }}
      </Button>
    </div>

    <template v-else>
      <div
        v-if="from"
        class="mb-6 space-y-4 rounded-lg border border-warning/50 bg-warning/10 p-4"
        data-test="second-factor-required"
      >
        <h2 class="font-semibold">
          {{ t("auth.securitySettings.required.title") }}
        </h2>
        <p class="text-sm">
          {{ t("auth.securitySettings.required.message") }}
        </p>
        <Button data-test="second-factor-continue" @click="goOn">
          {{ t("auth.securitySettings.required.goOn") }}
        </Button>
      </div>
      <MFASettings />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useKratosAuth } from "../../authentication/vue/use-kratos-auth";
import { safeFromQuery } from "../../authentication/core/safe-redirect";
import { useUserStore } from "../../stores/user-store";
import MFASettings from "../auth/MFASettings.vue";
import { Button } from "../ui/button";

const { t } = useI18n();
const route = useRoute();
const userStore = useUserStore();
const { signMeOut } = useKratosAuth();

const email = computed(() => userStore.user?.email ?? "");

// A native app opens this page in the phone's browser and names its own
// account: changing another one's second factors must not happen unnoticed.
const isOtherAccount = computed(
  () => !!route.query.account && route.query.account !== userStore.user?.id
);

const from = computed(() => safeFromQuery(route.query.from));
// A full load: what the app could not read at start is read again.
function goOn() {
  globalThis.location.assign(from.value);
}

const switching = ref(false);
async function switchAccount() {
  switching.value = true;
  try {
    await signMeOut({ from: route.fullPath });
  } finally {
    switching.value = false;
  }
}
</script>
