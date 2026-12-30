<template>
  <div class="flex min-h-screen items-center justify-center p-6">
    <Card class="w-full max-w-sm">
      <CardHeader class="space-y-1 text-center">
        <CardTitle class="text-xl">{{ $t("auth.sso.renew.title") }}</CardTitle>
        <CardDescription v-if="!refused" role="status">
          {{ $t(done ? "auth.sso.renew.done" : "auth.sso.renew.working") }}
        </CardDescription>
      </CardHeader>
      <CardContent v-if="refused">
        <SsoRefusal :code="refused" @retry="start" />
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
/**
 * Signs somebody in at their company's provider again (platform ADR 105): in a
 * tab of its own, that closes; or in the page itself, that comes back `from`.
 */
import { onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { AuthService } from "../../openapi/core";
import { ApiError } from "../../openapi/core/core/ApiError";
import { kratosService, useKratosAuth } from "../../authentication/vue";
import {
  SSO_CHANNEL,
  SSO_PROVIDER,
  type SsoDiscover,
} from "../../authentication/core/sso";
import {
  followTarget,
  safeFromQuery,
} from "../../authentication/core/safe-redirect";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import SsoRefusal from "./SsoRefusal.vue";

const props = defineProps<{ discover: SsoDiscover }>();
const route = useRoute();
const router = useRouter();
const { signInWithProvider, getCurrentSession } = useKratosAuth();
const refused = ref("");
const done = ref(false);

async function start() {
  refused.value = "";
  try {
    const found = await props.discover({});
    if (!found.sso) {
      refused.value = "other";
      return;
    }
    const back = new URL(route.path, globalThis.location.origin);
    back.searchParams.set("done", "1");
    const from = safeFromQuery(route.query.from);
    if (from) back.searchParams.set("from", from);
    await signInWithProvider(SSO_PROVIDER, {
      returnTo: back.toString(),
      ticket: found.ticket,
      refresh: true,
    });
  } catch {
    refused.value = "other";
  }
}

async function finish() {
  try {
    await AuthService.completeSocialSignIn();
  } catch (e) {
    const code = e instanceof ApiError ? (e.body?.code as string) : "";
    refused.value = code || "other";
    return;
  }
  kratosService.invalidateSession();
  await getCurrentSession();
  done.value = true;
  if (typeof BroadcastChannel !== "undefined") {
    const others = new BroadcastChannel(SSO_CHANNEL);
    others.postMessage("");
    others.close();
  }
  const from = safeFromQuery(route.query.from);
  if (from) followTarget(from, (path) => router.replace(path));
  else globalThis.close();
}

onMounted(() => (route.query.done === "1" ? finish() : start()));
</script>
