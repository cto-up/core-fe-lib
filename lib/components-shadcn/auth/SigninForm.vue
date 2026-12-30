<template>
  <!-- A live session makes the form unusable: Kratos rejects a new login flow
       with `session_already_available`. Offer the two real choices instead. -->
  <Card v-if="refusal" :class="cardClass">
    <CardContent :class="cn('grid gap-4 pt-6', embedded && 'px-0')">
      <SsoRefusal
        :code="refusal"
        :reference="queryText('ref')"
        @retry="retryCompany"
      />
      <Button variant="ghost" class="min-h-11" @click="leaveRefusal">
        {{
          $t(activeSession ? "auth.sso.session.signOut" : "auth.sso.otherWay")
        }}
      </Button>
    </CardContent>
  </Card>

  <Card v-else-if="activeSession" :class="cardClass">
    <CardHeader :class="cn('space-y-1 text-center', embedded && 'px-0')">
      <CardTitle class="text-2xl font-bold">
        {{ tf("title", "You're already signed in") }}
      </CardTitle>
      <CardDescription class="text-sm text-muted-foreground">
        {{ tf("subtitle", "This browser already has an active session.") }}
      </CardDescription>
    </CardHeader>
    <CardContent :class="cn('grid gap-4', embedded && 'px-0')">
      <div class="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
        <UserRound class="h-5 w-5 shrink-0 text-muted-foreground" />
        <div class="min-w-0">
          <p class="text-xs text-muted-foreground/70">
            {{ tf("signedInAs", "Signed in as") }}
          </p>
          <p class="truncate text-sm font-medium">{{ sessionEmail }}</p>
        </div>
      </div>
      <Button class="w-full" :disabled="switching" @click="continueToApp">
        {{ tf("continueButton", "Continue") }}
      </Button>
    </CardContent>
    <CardFooter :class="cn(embedded && 'px-0')">
      <Button
        variant="outline"
        class="w-full"
        :disabled="switching"
        @click="useAnotherAccount"
      >
        <Loader2 v-if="switching" class="mr-2 h-4 w-4 animate-spin" />
        {{
          switching
            ? tf("switching", "Signing out...")
            : tf("switchButton", "Sign in as a different user")
        }}
      </Button>
    </CardFooter>
  </Card>

  <Card v-else :class="cardClass">
    <CardHeader v-if="!embedded" class="space-y-1 text-center">
      <CardTitle class="text-2xl font-bold">
        {{ $t("auth.signIn.title") }}
      </CardTitle>
      <CardDescription class="text-sm text-muted-foreground">
        {{ $t("auth.signIn.subtitle") }}
      </CardDescription>
    </CardHeader>
    <CardContent :class="cn('grid gap-4', embedded && 'px-0 pt-0')">
      <template v-if="companyFirst">
        <Button
          class="min-h-11 w-full"
          data-testid="sso-company"
          :disabled="leaving"
          @click="company({})"
        >
          <Loader2 v-if="leaving" class="mr-2 h-4 w-4 animate-spin" />
          {{ continueWithLabel(host?.connectionName ?? "") }}
        </Button>
      </template>
      <template v-if="!onlyCompany">
        <!-- Messages Kratos attached to a flow it redirected us to. This is how
           account linking speaks: "that email is already used by another
           account — sign in below to add Google as another way in". Dropping
           them leaves the user staring at a bare form after a failed social
           sign-in, with no idea why. -->
        <div
          class="grid gap-4 [&[hidden]]:hidden"
          :hidden="!flowMessages.length"
        >
          <div
            v-for="message in flowMessages"
            :key="message.id"
            class="flex gap-2 rounded-md border p-3 text-sm"
            :class="
              message.type === 'error'
                ? 'border-error/40 bg-error/10 text-error'
                : 'border-primary/30 bg-primary/5 text-foreground'
            "
          >
            <Info class="mt-0.5 h-4 w-4 shrink-0" />
            <span>{{ messageText(message) }}</span>
          </div>
        </div>

        <!-- Social sign-in. Rendered from the login flow itself, so a provider
           that is not configured in kratos.yml simply produces no button.
           Wrapped in an always-mounted element rather than a `<template v-if>`
           for the reason spelled out in SignupPage.vue: these arrive after
           mount, and inserting them before an anchor captured at first render
           crashes the renderer once anything else has touched the DOM.
           `[&[hidden]]:hidden` because `grid` sets display and so beats the
           UA's `[hidden]` rule: without it the "OR" divider showed with no
           provider above it (lms#111). -->
        <div
          class="grid gap-4 [&[hidden]]:hidden"
          :hidden="!oidcProviders.length"
        >
          <Button
            v-for="provider in oidcProviders"
            :key="provider.value"
            variant="outline"
            class="w-full"
            :disabled="socialPending !== ''"
            @click="handleProviderSignIn(provider.value)"
          >
            <Loader2
              v-if="socialPending === provider.value"
              class="mr-2 h-4 w-4 animate-spin"
            />
            <GoogleMark
              v-else-if="provider.value === 'google'"
              class="mr-2 h-4 w-4"
            />
            <KeyRound v-else class="mr-2 h-4 w-4" />
            {{ continueWithLabel(provider.label) }}
          </Button>
          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <span class="w-full border-t" />
            </div>
            <div class="relative flex justify-center text-xs uppercase">
              <span class="bg-card px-2 text-muted-foreground">
                {{ tOr("auth.signIn.orContinueWith", "or") }}
              </span>
            </div>
          </div>
        </div>

        <div class="grid gap-2">
          <Label for="email">{{ $t("auth.signIn.emailLabel") }}</Label>
          <div class="relative">
            <Mail
              class="pointer-events-none absolute left-2.5 top-2.5 z-10 h-4 w-4 text-muted-foreground"
            />
            <Input
              id="email"
              v-model="email"
              type="email"
              class="pl-9"
              :autocomplete="emailFirst ? 'username' : undefined"
              :readonly="emailFirst && step === 'password' && !allWays"
              @blur="v$.email.$touch()"
              @keydown.enter="step === 'email' && askCompany()"
            />
          </div>
          <div v-if="v$.email.$errors.length" class="text-sm text-error">
            <span v-for="error of v$.email.$errors" :key="error.$uid">
              {{ error.$message }}
            </span>
          </div>
          <Button
            v-if="emailFirst && step === 'password' && !allWays"
            variant="link"
            class="h-auto min-h-6 justify-self-start p-0"
            data-testid="sso-change-email"
            @click="changeEmail"
          >
            {{ $t("auth.sso.changeEmail") }}
          </Button>
        </div>
        <Button
          v-if="step === 'email'"
          class="min-h-11 w-full"
          data-testid="sso-continue"
          :disabled="v$.email.$invalid || leaving"
          @click="askCompany"
        >
          <Loader2 v-if="leaving" class="mr-2 h-4 w-4 animate-spin" />
          {{ $t("auth.sso.continue") }}
        </Button>
        <div v-if="step === 'password'">
          <PasswordInput
            id="password"
            v-model="password"
            :label="$t('auth.signIn.passwordLabel')"
            placeholder="Your password"
            :autocomplete="emailFirst ? 'current-password' : undefined"
            required
            @blur="v$.password.$touch()"
            @keydown.enter="handleSignIn"
          />
          <div
            v-if="v$.password.$errors.length"
            class="text-sm text-error mt-1"
          >
            <span v-for="error of v$.password.$errors" :key="error.$uid">
              {{ error.$message }}
            </span>
          </div>
        </div>
        <Button
          v-if="step === 'password'"
          class="w-full"
          :disabled="v$.$invalid"
          @click="handleSignIn"
        >
          {{ $t("auth.signIn.loginButton") }}
        </Button>
      </template>
      <p v-if="problem" role="alert" class="text-sm text-error">
        {{ problem }}
      </p>
      <Button
        v-if="emailFirst && !allWays && step === 'email'"
        variant="ghost"
        class="min-h-11 w-full"
        data-testid="sso-other-way"
        @click="showAllWays"
      >
        {{ $t("auth.sso.otherWay") }}
      </Button>
    </CardContent>
    <CardFooter
      v-if="!onlyCompany"
      :class="cn('flex flex-col gap-4', embedded && 'px-0')"
    >
      <Button variant="link" class="text-xs text-muted-foreground" as-child>
        <router-link :to="recoveryPath">
          {{ $t("auth.signIn.forgotPassword") }}
        </router-link>
      </Button>
      <div v-if="canSignUp" class="text-sm text-center text-muted-foreground">
        {{ $t("auth.signIn.noAccount") }}
        <Button variant="link" class="p-0 h-auto font-normal" as-child>
          <router-link :to="signupTo">
            {{ $t("auth.signIn.signUpLink") }}
          </router-link>
        </Button>
      </div>
    </CardFooter>
  </Card>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import { useVuelidate } from "@vuelidate/core";
import { required, email as emailRule } from "@vuelidate/validators";
import { useKratosAuth, useTenant } from "../../authentication/vue";
import {
  getFlowOrigin,
  getOidcProviders,
  kratosService,
  providerDisplayName,
  KratosFlowType,
  KratosMessageIds,
  type KratosFlow,
  type KratosOidcProvider,
  type KratosUiMessage,
} from "../../authentication/core/kratos-service";
import {
  followTarget,
  safeFromQuery,
  withFrom,
} from "../../authentication/core/safe-redirect";
import { useUserStore } from "core-fe-lib/stores/user-store";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  CardDescription,
} from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { cn } from "../utils";
import { Info, KeyRound, Loader2, Mail, UserRound } from "lucide-vue-next";
import PasswordInput from "../primitives/PasswordInput.vue";
import GoogleMark from "../primitives/GoogleMark.vue";
import {
  SSO_PROVIDER,
  ssoSignOut,
  type SsoDiscover,
  type SsoFound,
} from "../../authentication/core/sso";
import { appSignIn } from "../../authentication/core/kratos-config";
import SsoRefusal from "./SsoRefusal.vue";

const props = withDefaults(
  defineProps<{
    recoveryPath?: string;
    signupPath?: string;
    /** Where "Continue" goes when there is no `?from=` on the URL. */
    continuePath?: string;
    /**
     * In-app path the browser returns to after a social sign-in round-trip.
     *
     * Multi-tenant consumers point this at a page that attaches the freshly
     * created identity to the tenant of the current host — Kratos creates the
     * identity but knows nothing about tenants, so without that step the user
     * gets a session the API then rejects. Defaults to "/" for single-tenant
     * apps, where the identity already carries everything it needs.
     *
     * MUST be reachable at a `selfservice.allowed_return_urls` origin, or
     * Kratos silently falls back to its default return URL.
     */
    socialReturnPath?: string;
    /**
     * OAuth `prompt` forwarded to the provider. `select_account` makes it show
     * its account chooser on every sign-in, so signing out of this app no
     * longer looks like it did nothing — at the cost of one click. Empty
     * string sends nothing and lets the provider decide (straight back in).
     */
    socialPrompt?: string;
    /**
     * Drop the card chrome and the "Sign In" heading, for a page that already
     * says what this is (the tenant welcome page).
     */
    embedded?: boolean;
    /**
     * Company sign-in (platform ADR 105): the email is asked first, and this
     * says whether a company signs it in. Absent, the form asks for both.
     */
    discover?: SsoDiscover;
  }>(),
  {
    recoveryPath: "/user/me/password-reset-request",
    signupPath: "/signup",
    continuePath: "/",
    socialReturnPath: "/",
    socialPrompt: "select_account",
    embedded: false,
    discover: undefined,
  }
);

const cardClass = computed(() =>
  props.embedded
    ? "relative w-full bg-transparent shadow-none"
    : "relative z-10 w-full max-w-sm backdrop-blur-sm bg-card/80"
);

// Consumer apps may ship their own `auth.*` dictionary rather than
// core-fe-lib's, in which case keys added here would render as raw key paths.
// Every new string therefore carries a literal fallback.
const { t, te } = useI18n();
const tf = (key: string, fallback: string): string => {
  const full = `auth.alreadySignedIn.${key}`;
  return te(full) ? t(full) : fallback;
};
/** Same guarantee as `tf`, for keys outside the `alreadySignedIn` group. */
const tOr = (key: string, fallback: string): string =>
  te(key) ? t(key) : fallback;
/**
 * What to actually show for a message Kratos attached to the flow.
 *
 * Only the account-linking prompt is reworded. Kratos's own text is accurate
 * but written for developers — it repeats the email, says "at google", and
 * never states the reassuring part: nothing is broken, you already have an
 * account, this is a one-time step. That sentence is the difference between a
 * user typing their password and filing a ticket.
 *
 * Anything we do not recognise falls through to Kratos's text verbatim, so a
 * new or changed message still reaches the user instead of vanishing.
 */
function messageText(message: KratosUiMessage): string {
  if (message.id === KratosMessageIds.LOGIN_LINK_ACCOUNT) {
    const ctx = message.context ?? {};
    const email = String(
      ctx.duplicateIdentifier ?? ctx.duplicate_identifier ?? ""
    );
    const provider = providerDisplayName(String(ctx.provider ?? ""));
    if (email && provider) {
      return te("auth.signIn.linkAccount")
        ? t("auth.signIn.linkAccount", { email, provider })
        : `You already have an account with ${email}. Enter your password once and we'll connect ${provider} to it — next time, one click is enough.`;
    }
  }
  return message.text;
}

/** Kept separate from `tOr`: this one needs a runtime interpolation argument. */
const continueWithLabel = (provider: string): string =>
  te("auth.signIn.continueWith")
    ? t("auth.signIn.continueWith", { provider })
    : `Continue with ${provider}`;

const email = ref("");
const password = ref("");
const switching = ref(false);
const route = useRoute();
const signupTo = computed(() =>
  withFrom(props.signupPath, safeFromQuery(route.query.from))
);
const router = useRouter();
const userStore = useUserStore();
const { canSignUp, socialSignInEnabled } = useTenant();
const { signMeIn, signInWithProvider, getCurrentSession, clearSession } =
  useKratosAuth();

const oidcProviders = ref<KratosOidcProvider[]>([]);
const socialPending = ref("");

// A flow Kratos redirected us to (`/auth/login?flow=…`) rather than one we
// minted. Held so both submit paths reuse it — see signMeIn's note on why
// replacing it silently breaks account linking.
const pendingFlow = ref<KratosFlow | null>(null);
const flowMessages = computed(() => pendingFlow.value?.ui?.messages ?? []);

const activeSession = computed(() =>
  userStore.session?.active ? userStore.session : null
);
const sessionEmail = computed(
  () => activeSession.value?.identity?.traits?.email ?? ""
);

// --- company sign-in ---
const emailFirst = computed(() => !!props.discover);
const queryText = (key: string) =>
  typeof route.query[key] === "string" ? (route.query[key] as string) : "";
const inApp = !!appSignIn();
const refusal = ref(props.discover ? queryText("sso_error") : "");
const step = ref<"email" | "password">(props.discover ? "email" : "password");
const host = ref<SsoFound | null>(null);
const allWays = ref(false);
const leaving = ref(false);
const problem = ref("");
const companyFirst = computed(() => !!host.value?.sso && !allWays.value);
const onlyCompany = computed(
  () => companyFirst.value && !!host.value?.required
);

/** Leaves for the company's provider; false when no company signs this in. */
async function company(ask: Parameters<SsoDiscover>[0]): Promise<boolean> {
  if (!props.discover) return false;
  leaving.value = true;
  problem.value = "";
  try {
    const found = await props.discover({
      ...ask,
      fresh: ssoSignOut.happened(),
      ...(inApp ? { app: true } : {}),
    });
    if (!found.sso) {
      leaving.value = false;
      return false;
    }
    await signInWithProvider(SSO_PROVIDER, {
      returnTo: returnAddress(),
      ticket: found.ticket,
      subdomain: found.subdomain,
    });
    // In the app the page is still here: they may have closed the browser.
    if (inApp) leaving.value = false;
    return true;
  } catch (e) {
    leaving.value = false;
    problem.value = t(
      (e as { status?: number }).status === 429
        ? "auth.sso.tooMany"
        : "auth.sso.unreachable"
    );
    return true;
  }
}

async function askCompany() {
  if (leaving.value || !(await v$.value.email.$validate())) return;
  if (await company({ email: email.value.trim() })) return;
  await toPassword();
}

async function toPassword() {
  step.value = "password";
  await nextTick();
  document.getElementById(email.value ? "password" : "email")?.focus();
}

async function changeEmail() {
  step.value = "email";
  password.value = "";
  await nextTick();
  document.getElementById("email")?.focus();
}

async function showAllWays() {
  allWays.value = true;
  problem.value = "";
  await toPassword();
}

async function retryCompany() {
  const known = queryText("email");
  if (!(await company(known ? { email: known } : {}))) await leaveRefusal();
  else if (problem.value) refusal.value = "sso_provider_down";
}

async function leaveRefusal() {
  if (activeSession.value) await useAnotherAccount();
  refusal.value = "";
  allWays.value = true;
  await toPassword();
}

async function startCompany() {
  if (!props.discover) return;
  email.value = queryText("email");
  if (refusal.value) return;
  // An app tile at the provider opens this address, and names its connection.
  const tile = queryText("sso");
  if (tile && !activeSession.value && (await company({ connectionId: tile })))
    return;
  try {
    host.value = await props.discover({});
  } catch {
    // The page still works: the email finds the company.
  }
}

// The host app's router guard normally redirects a signed-in visitor before we
// mount. This covers the cases it cannot: a consumer with no such guard, and a
// session that only becomes observable after the page has rendered.
onMounted(async () => {
  void startCompany();
  // Kratos sends the browser here with `?flow=` when it needs the UI to finish
  // something it started — account linking above all. Adopt that flow instead
  // of starting a fresh one.
  const flowId = typeof route.query.flow === "string" ? route.query.flow : "";
  if (flowId) {
    try {
      const flow = await kratosService.getFlow(KratosFlowType.Login, flowId);

      // Kratos takes a single `login.ui_url`, so a flow it diverts to the UI —
      // account linking, an expired flow — lands every tenant on that one host.
      // Send the user back to the host they started on, carrying the flow: it
      // is the same flow either way (the Kratos cookies span the parent
      // domain), and finishing a sign-in on someone else's branding reads as a
      // bug. Guarded to same-registrable-domain, so this cannot become an open
      // redirect.
      const origin = getFlowOrigin(flow);
      if (origin) {
        globalThis.location.replace(
          `${origin}${route.path}?flow=${encodeURIComponent(flowId)}`
        );
        return;
      }

      pendingFlow.value = flow;
      // Kratos asks for a password here, to link the two.
      allWays.value = true;
      step.value = "password";
      oidcProviders.value = socialSignInEnabled.value
        ? getOidcProviders(flow)
        : [];
      return;
    } catch {
      // Expired or already consumed — fall through and behave as a plain visit
      // rather than stranding the user on a dead form.
    }
  }

  if (!activeSession.value) {
    void getCurrentSession();
    void loadOidcProviders();
  }
});

// Re-probe if the tenant payload lands after mount and permits social sign-in.
// It is fetched asynchronously at startup, so on a cold load the first mount can
// see an empty tenant; without this the buttons would simply never appear.
watch(socialSignInEnabled, (enabled) => {
  if (enabled && !activeSession.value && !oidcProviders.value.length) {
    void loadOidcProviders();
  }
});

/**
 * Ask Kratos which social providers this deployment offers.
 *
 * Deliberately a throwaway flow: the flow the user eventually submits is minted
 * fresh at click time, because this one may well have expired by then. All we
 * want here is the list of buttons to draw — a deployment with no `oidc` method
 * configured returns no such nodes and the section disappears on its own.
 */
async function loadOidcProviders(): Promise<void> {
  // Per-tenant kill switch. Checked before the probe rather than in the
  // template so a tenant that turned social sign-in off pays no round trip.
  if (!socialSignInEnabled.value) {
    oidcProviders.value = [];
    return;
  }
  try {
    const flow = await kratosService.initLoginFlow(false);
    oidcProviders.value = getOidcProviders(flow);
  } catch {
    // Social sign-in is additive: if the probe fails (offline, an already-live
    // session, Kratos unhappy), the password form must still work.
    oidcProviders.value = [];
  }
}

function returnAddress(): string {
  const from = safeFromQuery(route.query.from);
  const returnTo = new URL(props.socialReturnPath, globalThis.location.origin);
  if (from) returnTo.searchParams.set("from", from);
  return returnTo.toString();
}

async function handleProviderSignIn(provider: string): Promise<void> {
  socialPending.value = provider;
  try {
    await signInWithProvider(provider, {
      returnTo: returnAddress(),
      flow: pendingFlow.value,
      prompt: props.socialPrompt || undefined,
    });
  } catch {
    socialPending.value = "";
  }
}

function continueToApp() {
  // An app path, or a page on the base domain (a docs site): never another site.
  followTarget(safeFromQuery(route.query.from) || props.continuePath, (path) =>
    router.push(path)
  );
}

async function useAnotherAccount() {
  switching.value = true;
  try {
    await clearSession();
  } finally {
    switching.value = false;
  }
}

const rules = {
  email: {
    required,
    emailRule,
  },
  password: {
    required,
  },
};

const v$ = useVuelidate(rules, { email, password });

const handleSignIn = async () => {
  const isFormCorrect = await v$.value.$validate();
  if (isFormCorrect) {
    signMeIn(email.value, password.value, pendingFlow.value);
  }
};
</script>
