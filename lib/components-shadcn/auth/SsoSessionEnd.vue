<!-- Above any other dialog, for the reason Aal2VerificationDialog gives. -->
<template>
  <div
    v-if="notice"
    role="status"
    data-testid="sso-session-notice"
    class="fixed inset-x-4 bottom-4 z-[90] mx-auto flex max-w-lg flex-wrap items-center gap-3 rounded-md border bg-background p-3 text-sm shadow-lg"
  >
    <p class="min-w-40 flex-1">
      {{
        ended
          ? $t("auth.sso.session.over")
          : $t("auth.sso.session.soon", { minutes }, minutes)
      }}
    </p>
    <Button class="min-h-11" @click="session.openProvider()">
      {{ $t(ended ? "auth.sso.session.again" : "auth.sso.session.stay") }}
    </Button>
    <Button
      v-if="!ended"
      variant="ghost"
      class="min-h-11"
      @click="hidden = true"
    >
      {{ $t("auth.sso.session.hide") }}
    </Button>
  </div>
  <DialogRoot :open="session.asking" @update:open="session.notNow()">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[100] bg-black/80" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-[100] grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg"
        data-testid="sso-session-dialog"
        @pointer-down-outside.prevent
      >
        <DialogTitle class="text-lg font-semibold">
          {{
            $t(
              session.refused
                ? "auth.sso.session.refusedTitle"
                : "auth.sso.session.title"
            )
          }}
        </DialogTitle>
        <DialogDescription class="text-sm text-muted-foreground">
          {{
            $t(
              session.refused
                ? "auth.sso.session.refused"
                : "auth.sso.session.kept"
            )
          }}
        </DialogDescription>
        <div class="flex flex-wrap justify-end gap-2">
          <Button
            v-if="session.refused"
            variant="outline"
            class="min-h-11"
            @click="signMeOut()"
          >
            {{ $t("auth.sso.session.signOut") }}
          </Button>
          <Button
            v-else
            variant="outline"
            class="min-h-11"
            @click="session.notNow()"
          >
            {{ $t("auth.sso.session.later") }}
          </Button>
          <Button class="min-h-11" @click="session.openProvider()">
            {{
              $t(
                session.refused ? "auth.sso.tryAgain" : "auth.sso.session.again"
              )
            }}
          </Button>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "radix-vue";
import { Button } from "../ui/button";
import { useKratosAuth, useSsoSessionStore } from "../../authentication/vue";

const MINUTE = 60_000;
const WARN_BEFORE = 10 * MINUTE;

const session = useSsoSessionStore();
const auth = useKratosAuth();
const now = ref(Date.now());
const hidden = ref(false);
const left = computed(() =>
  session.endsAt ? session.endsAt.getTime() - now.value : Infinity
);
const minutes = computed(() => Math.max(1, Math.ceil(left.value / MINUTE)));
const ended = computed(() => session.later || left.value <= 0);
const notice = computed(
  () =>
    !session.asking &&
    (session.later || (left.value <= WARN_BEFORE && !hidden.value))
);

const clock = setInterval(() => (now.value = Date.now()), MINUTE / 2);
onUnmounted(() => clearInterval(clock));
watch(
  () => session.endsAt?.getTime(),
  () => {
    now.value = Date.now();
    hidden.value = false;
  }
);

async function signMeOut() {
  session.forget();
  await auth.signMeOut();
}
</script>
