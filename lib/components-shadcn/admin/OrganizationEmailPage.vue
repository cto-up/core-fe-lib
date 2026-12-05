<template>
  <div class="container mx-auto p-4 md:p-6">
    <div class="max-w-2xl space-y-6">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">
          {{ $t("core.organizationEmail.title") }}
        </h2>
        <p class="mt-1 text-muted-foreground">
          {{ $t("core.organizationEmail.subtitle") }}
        </p>
      </div>

      <p v-if="failed" role="alert" class="text-error">
        {{ $t(`core.organizationEmail.${failed}`) }}
      </p>
      <p
        v-else-if="!settings"
        class="flex items-center gap-2 text-muted-foreground"
      >
        <Loader2 class="h-4 w-4 animate-spin" aria-hidden="true" />
        {{ $t("core.organizationEmail.loading") }}
      </p>

      <template v-else>
        <Card class="border" data-testid="organization-email-sender">
          <CardContent class="space-y-3 p-4">
            <div class="flex items-start gap-3">
              <Mail
                class="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <div class="min-w-0 space-y-1">
                <p class="break-words font-medium">{{ senderLine }}</p>
                <p class="text-sm text-muted-foreground">
                  {{
                    $t(
                      accountEmails
                        ? "core.organizationEmail.membersOurs"
                        : "core.organizationEmail.alwaysOurs",
                      { from: settings.platformFrom }
                    )
                  }}
                </p>
              </div>
            </div>
            <div
              v-if="failing"
              role="alert"
              class="break-words text-sm text-error"
              data-testid="organization-email-failing"
            >
              <p>{{ failing.why }}</p>
              <p>{{ failing.notSent }}</p>
              <p v-if="accountEmails">
                {{ $t("core.organizationEmail.noResets") }}
              </p>
            </div>
            <p
              v-else-if="settings.current && !settings.current.readable"
              role="alert"
              class="text-sm text-error"
            >
              {{ $t("core.organizationEmail.unreadable") }}
            </p>
            <div
              v-if="dnsMissing"
              class="flex items-start gap-2 text-sm"
              data-testid="organization-email-dns"
            >
              <TriangleAlert
                class="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p>{{ dnsMissing }}</p>
            </div>
            <Button
              v-if="settings.current"
              variant="outline"
              size="sm"
              :disabled="busy"
              data-testid="organization-email-reset"
              @click="backToPlatform"
            >
              {{ $t("core.organizationEmail.reset") }}
            </Button>
          </CardContent>
        </Card>

        <Card v-if="settings.pending && !editing" class="border border-primary">
          <CardContent class="p-4">
            <form class="space-y-4" novalidate @submit.prevent="confirm">
              <div class="space-y-1">
                <Label for="organization-email-code">
                  {{
                    $t("core.organizationEmail.codeSent", {
                      to: settings.pending.sentTo,
                    })
                  }}
                </Label>
                <p class="break-words text-sm text-muted-foreground">
                  {{
                    $t("core.organizationEmail.codeHelp", {
                      from: settings.pending.from ?? "",
                      time: time(settings.pending.expiresAt),
                    })
                  }}
                </p>
              </div>
              <div class="space-y-1">
                <Input
                  id="organization-email-code"
                  v-model="code"
                  inputmode="numeric"
                  autocomplete="one-time-code"
                  class="w-40 text-lg tracking-widest"
                  :aria-invalid="!!codeError"
                  aria-describedby="organization-email-code-error"
                  data-testid="organization-email-code"
                />
                <p
                  id="organization-email-code-error"
                  role="alert"
                  class="text-sm text-error"
                >
                  {{ codeError }}
                </p>
              </div>
              <div class="flex flex-wrap gap-2">
                <Button type="submit" :disabled="busy || code.trim() === ''">
                  <Loader2
                    v-if="busy"
                    class="mr-2 h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  {{ $t("core.organizationEmail.confirm") }}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  :disabled="busy"
                  data-testid="organization-email-again"
                  @click="sendAgain"
                >
                  {{ $t("core.organizationEmail.sendAgain") }}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  :disabled="busy"
                  data-testid="organization-email-edit"
                  @click="editing = true"
                >
                  {{ $t("core.organizationEmail.edit") }}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card v-else class="border">
          <CardContent class="p-4">
            <form class="space-y-4" novalidate @submit.prevent="sendTest">
              <h3 class="font-medium">
                {{ $t("core.organizationEmail.formTitle") }}
              </h3>

              <fieldset v-if="settings.connections.length" class="space-y-2">
                <legend class="text-sm">
                  {{ $t("core.organizationEmail.which") }}
                </legend>
                <label
                  v-for="choice in choices"
                  :key="choice.id"
                  class="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border p-3"
                >
                  <input
                    v-model="chosen"
                    type="radio"
                    name="organization-email-account"
                    class="h-4 w-4 accent-primary"
                    :value="choice.id"
                  />
                  <span class="min-w-0 break-words text-sm">
                    {{ choice.name }}
                    <span v-if="choice.from" class="text-muted-foreground">
                      {{ choice.from }}
                    </span>
                  </span>
                </label>
                <p
                  v-if="errors.account"
                  role="alert"
                  class="text-sm text-error"
                >
                  {{ errors.account }}
                </p>
              </fieldset>

              <div v-if="!chosen" class="grid gap-4 sm:grid-cols-6">
                <div
                  v-for="field in fields"
                  :key="field.name"
                  class="space-y-1"
                  :class="field.span"
                >
                  <Label :for="`organization-email-${field.name}`">
                    {{ $t(`core.organizationEmail.fields.${field.name}`) }}
                  </Label>
                  <Input
                    :id="`organization-email-${field.name}`"
                    v-model="form[field.name]"
                    v-bind="field.attrs"
                    :placeholder="placeholder(field.name)"
                    :aria-invalid="!!errors[field.name]"
                    :aria-describedby="`organization-email-${field.name}-help`"
                    :data-testid="`organization-email-${field.name}`"
                  />
                  <p
                    :id="`organization-email-${field.name}-help`"
                    :role="errors[field.name] ? 'alert' : undefined"
                    class="break-words text-sm"
                    :class="
                      errors[field.name]
                        ? 'text-error'
                        : 'text-muted-foreground'
                    "
                  >
                    {{ errors[field.name] || help(field.name) }}
                  </p>
                </div>
              </div>

              <p
                v-if="errors.form"
                role="alert"
                class="break-words text-sm text-error"
              >
                {{ errors.form }}
              </p>
              <div class="flex flex-wrap items-center gap-2">
                <Button
                  type="submit"
                  :disabled="busy"
                  data-testid="organization-email-test"
                >
                  <Loader2
                    v-if="testing"
                    class="mr-2 h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  {{
                    $t(
                      testing
                        ? "core.organizationEmail.testing"
                        : "core.organizationEmail.test"
                    )
                  }}
                </Button>
                <Button
                  v-if="settings.pending"
                  type="button"
                  variant="ghost"
                  :disabled="busy"
                  @click="editing = false"
                >
                  {{ $t("core.organizationEmail.backToCode") }}
                </Button>
              </div>
              <p class="text-sm text-muted-foreground">
                {{ $t("core.organizationEmail.testHelp") }}
              </p>
            </form>
          </CardContent>
        </Card>

        <Card class="border">
          <CardContent class="p-4">
            <form class="space-y-2" novalidate @submit.prevent="saveReplyTo">
              <Label for="organization-email-reply-to">
                {{ $t("core.organizationEmail.replyTo") }}
              </Label>
              <div class="flex flex-wrap gap-2">
                <div class="min-w-0 flex-1 basis-56">
                  <Input
                    id="organization-email-reply-to"
                    v-model="replyTo"
                    type="email"
                    autocomplete="off"
                    :aria-invalid="!!errors.replyTo"
                    aria-describedby="organization-email-reply-to-help"
                    data-testid="organization-email-reply-to"
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  :disabled="
                    busy || replyTo.trim() === (settings.replyTo ?? '')
                  "
                >
                  {{ $t("core.organizationEmail.save") }}
                </Button>
              </div>
              <p
                id="organization-email-reply-to-help"
                :role="errors.replyTo ? 'alert' : undefined"
                class="text-sm"
                :class="errors.replyTo ? 'text-error' : 'text-muted-foreground'"
              >
                {{
                  errors.replyTo ||
                  $t("core.organizationEmail.replyToHelp", { from: repliesTo })
                }}
              </p>
            </form>
          </CardContent>
        </Card>

        <Card v-if="settings.current" class="border">
          <CardContent class="space-y-2 p-4">
            <div class="flex items-start gap-3">
              <Checkbox
                id="organization-email-account-emails"
                class="mt-0.5"
                :checked="accountEmails"
                :disabled="busy || settings.required"
                aria-describedby="organization-email-account-emails-help"
                data-testid="organization-email-account-emails"
                @update:checked="(on: boolean) => save('accountEmails', on)"
              />
              <div class="min-w-0 space-y-1">
                <Label for="organization-email-account-emails">
                  {{ $t("core.organizationEmail.accountEmails") }}
                </Label>
                <p
                  id="organization-email-account-emails-help"
                  :role="errors.accountEmails ? 'alert' : undefined"
                  :class="[
                    'text-sm',
                    errors.accountEmails
                      ? 'text-error'
                      : 'text-muted-foreground',
                  ]"
                >
                  {{
                    errors.accountEmails ||
                    (settings.required
                      ? $t("core.organizationEmail.accountEmailsRequired")
                      : $t("core.organizationEmail.accountEmailsHelp"))
                  }}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card v-if="settings.current" class="border">
          <CardContent class="p-4">
            <form class="space-y-2" novalidate @submit.prevent="saveDailyMax">
              <Label for="organization-email-daily-max">
                {{ $t("core.organizationEmail.dailyMax") }}
              </Label>
              <div class="flex flex-wrap gap-2">
                <Input
                  id="organization-email-daily-max"
                  v-model="dailyMax"
                  inputmode="numeric"
                  autocomplete="off"
                  class="w-32"
                  :aria-invalid="!!errors.dailyMax"
                  aria-describedby="organization-email-daily-max-help"
                  data-testid="organization-email-daily-max"
                />
                <Button
                  type="submit"
                  variant="outline"
                  :disabled="
                    busy ||
                    String(dailyMax).trim() === String(settings.dailyMax ?? '')
                  "
                >
                  {{ $t("core.organizationEmail.save") }}
                </Button>
              </div>
              <p
                id="organization-email-daily-max-help"
                :role="errors.dailyMax ? 'alert' : undefined"
                class="text-sm"
                :class="
                  errors.dailyMax ? 'text-error' : 'text-muted-foreground'
                "
              >
                {{
                  errors.dailyMax || $t("core.organizationEmail.dailyMaxHelp")
                }}
              </p>
              <p
                class="flex items-start gap-2 text-sm"
                data-testid="organization-email-sent-today"
              >
                <TriangleAlert
                  v-if="nearLimit"
                  class="mt-0.5 h-4 w-4 shrink-0 text-warning"
                  aria-hidden="true"
                />
                {{ sentToday }}
              </p>
            </form>
          </CardContent>
        </Card>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Loader2, Mail, TriangleAlert } from "lucide-vue-next";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useToast } from "../ui/toast";
import { useDialog } from "../composables/useDialog";
import { useErrors } from "../composables/useErrors";
import { ApiError } from "../../openapi/core/core/ApiError";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import type { OrganizationEmail } from "../../openapi/core/models/OrganizationEmail";
import type { OrganizationEmailRefusal } from "../../openapi/core/models/OrganizationEmailRefusal";
import type { OrganizationEmailUpdate } from "../../openapi/core/models/OrganizationEmailUpdate";

type FieldName =
  | "host"
  | "port"
  | "username"
  | "password"
  | "from"
  | "fromName";

const { t, te, locale } = useI18n();
const { toast } = useToast();
const { dialog } = useDialog();
const { handleError } = useErrors();

const settings = ref<OrganizationEmail | null>(null);
/** The i18n key of why the settings did not load; "" while they have. */
const failed = ref<"" | "failed" | "forbidden">("");
const busy = ref(false);
const testing = ref(false);
const editing = ref(false);
const code = ref("");
const codeError = ref("");
const replyTo = ref("");
const dailyMax = ref<string | number>("");
/** The connection to use; "" is a server given here. */
const chosen = ref("");
const form = reactive<Record<FieldName, string | number>>({
  host: "",
  port: 587,
  username: "",
  password: "",
  from: "",
  fromName: "",
});
const errors = reactive<
  Partial<
    Record<
      FieldName | "account" | "form" | "replyTo" | "dailyMax" | "accountEmails",
      string
    >
  >
>({});

const fields: {
  name: FieldName;
  span: string;
  attrs: Record<string, string>;
}[] = [
  { name: "host", span: "sm:col-span-4", attrs: { autocomplete: "off" } },
  {
    name: "port",
    span: "sm:col-span-2",
    attrs: { inputmode: "numeric", autocomplete: "off" },
  },
  { name: "username", span: "sm:col-span-3", attrs: { autocomplete: "off" } },
  {
    name: "password",
    span: "sm:col-span-3",
    attrs: { type: "password", autocomplete: "new-password" },
  },
  {
    name: "from",
    span: "sm:col-span-3",
    attrs: { type: "email", autocomplete: "off" },
  },
  { name: "fromName", span: "sm:col-span-3", attrs: { autocomplete: "off" } },
];

/** Where a refusal is shown: beside what there is to change. */
const FIELD_OF: Record<string, FieldName | "account" | "replyTo"> = {
  auth: "password",
  password_required: "password",
  dial: "host",
  timeout: "host",
  host_refused: "host",
  host_invalid: "host",
  tls: "port",
  username_required: "username",
  from_invalid: "from",
  sender_rejected: "from",
  connection_unknown: "account",
  account_unavailable: "account",
  sign_in_again: "account",
  reply_to_invalid: "replyTo",
};

const senderLine = computed(() => {
  const { current, platformFrom } = settings.value!;
  if (!current) {
    return t("core.organizationEmail.leavesFrom", { from: platformFrom });
  }
  if (!current?.from) return t("core.organizationEmail.leavesNowhere");
  return t("core.organizationEmail.leavesSince", {
    from: current.from,
    date: current.since
      ? new Date(current.since).toLocaleDateString(locale.value, {
          dateStyle: "long",
        })
      : "",
  });
});

/** Members' account emails leave by the organization's server too (office#523). */
const accountEmails = computed(
  () =>
    !!settings.value?.current &&
    (settings.value.accountEmails || settings.value.required)
);

const failing = computed(() => {
  const health = settings.value?.health;
  if (!health?.failing) return null;
  return {
    why: t("core.organizationEmail.failing", {
      since: health.since
        ? new Date(health.since).toLocaleString(locale.value, {
            dateStyle: "long",
            timeStyle: "short",
          })
        : "",
      why: refusalWords(health.lastError ?? "", health.lastAnswer),
    }),
    notSent: t(
      "core.organizationEmail.notSent",
      { n: health.notSent },
      health.notSent
    ),
  };
});

const nearLimit = computed(() => {
  const { dailyMax: max, sentToday: sent } = settings.value!;
  return !!max && sent >= 0.8 * max;
});

const sentToday = computed(() => {
  const { dailyMax: max, sentToday: sent } = settings.value!;
  if (!max) return t("core.organizationEmail.sentToday", { n: sent }, sent);
  return t(
    sent >= max
      ? "core.organizationEmail.limitReached"
      : "core.organizationEmail.sentOf",
    { n: sent, max }
  );
});

const dnsMissing = computed(() => {
  const dns = settings.value?.dns;
  if (!dns || (dns.spf && dns.dmarc)) return "";
  const records = [dns.spf ? "" : "SPF", dns.dmarc ? "" : "DMARC"].filter(
    Boolean
  );
  return t("core.organizationEmail.dnsMissing", {
    domain: dns.domain,
    records: new Intl.ListFormat(locale.value).format(records),
  });
});

/** Where an email nobody signed goes back to when no reply-to is set. */
const repliesTo = computed(() => {
  const { current, platformFrom } = settings.value!;
  return current?.from || platformFrom;
});

const choices = computed(() => [
  ...settings.value!.connections,
  { id: "", name: t("core.organizationEmail.another"), from: "" },
]);

/** A stored password is kept for the server and user name it was given for. */
const passwordKept = computed(() =>
  [settings.value?.pending, settings.value?.current].some(
    (s) =>
      !!s?.host &&
      s.host.toLowerCase() === String(form.host).trim().toLowerCase() &&
      s.username === String(form.username).trim()
  )
);

function placeholder(name: FieldName) {
  if (name === "host") return "smtp.example.com";
  if (name === "password" && passwordKept.value) return "••••••••";
  return "";
}

function help(name: FieldName) {
  if (name === "password" && passwordKept.value)
    return t("core.organizationEmail.help.passwordKept");
  const key = `core.organizationEmail.help.${name}`;
  return te(key) ? t(key) : "";
}

const time = (at: string) =>
  new Date(at).toLocaleTimeString(locale.value, { timeStyle: "short" });

function show(next: OrganizationEmail) {
  settings.value = next;
  replyTo.value = next.replyTo ?? "";
  dailyMax.value = next.dailyMax ?? "";
}

function fillForm() {
  const s = settings.value?.pending ?? settings.value?.current;
  if (!s) return;
  if (!s.ownedByPage) {
    chosen.value = settings.value!.connections.some(
      (c) => c.id === s.connectionId
    )
      ? s.connectionId
      : "";
    return;
  }
  Object.assign(form, {
    host: s.host ?? "",
    port: s.port ?? 587,
    username: s.username ?? "",
    from: s.from ?? "",
    fromName: s.fromName ?? "",
  });
}

function clearErrors() {
  for (const key of Object.keys(errors))
    delete errors[key as keyof typeof errors];
  codeError.value = "";
}

function refusalWords(
  refusal: string,
  answer?: string,
  otherwise = t("core.organizationEmail.refusals.connection"),
  n = 0
) {
  const key = `core.organizationEmail.refusals.${refusal}`;
  const words = te(key) ? t(key, { n }, n) : otherwise;
  return answer
    ? `${words} ${t("core.organizationEmail.serverAnswer", { answer })}`
    : words;
}

/** The refusal in words; null for anything else, already reported. */
function refusalOf(e: unknown): { code: string; words: string } | null {
  const body =
    e instanceof ApiError
      ? (e.body as OrganizationEmailRefusal | undefined)
      : undefined;
  if (!body?.code) {
    handleError(e);
    return null;
  }
  const words = refusalWords(
    body.code,
    body.answer,
    body.error,
    body.attemptsLeft
  );
  return { code: body.code, words };
}

const focus = async (id: string) => {
  await nextTick();
  document.getElementById(`organization-email-${id}`)?.focus();
};

async function test(body: OrganizationEmailUpdate) {
  clearErrors();
  busy.value = testing.value = true;
  try {
    show(await DefaultService.updateOrganizationEmail(body));
    editing.value = false;
    code.value = "";
    form.password = "";
    await focus("code");
    return true;
  } catch (e) {
    const refusal = refusalOf(e);
    if (!refusal) return false;
    let field = FIELD_OF[refusal.code];
    // The fields are not shown for an account the organization already has.
    if (field && field !== "replyTo" && body.connectionId) field = "account";
    errors[field ?? "form"] = refusal.words;
    // Send again was asked beside the code, and the answer is about the form.
    editing.value = true;
    if (field) void focus(field);
    return false;
  } finally {
    busy.value = testing.value = false;
  }
}

const sendTest = () =>
  test(
    chosen.value
      ? { connectionId: chosen.value }
      : {
          smtp: {
            host: String(form.host),
            port: Number(form.port) || 0,
            username: String(form.username),
            password: String(form.password),
            from: String(form.from),
            fromName: String(form.fromName),
          },
        }
  );

async function sendAgain() {
  const p = settings.value!.pending!;
  const sent = await test(
    p.ownedByPage
      ? {
          smtp: {
            host: p.host ?? "",
            port: p.port ?? 587,
            username: p.username ?? "",
            from: p.from ?? "",
            fromName: p.fromName,
          },
        }
      : { connectionId: p.connectionId }
  );
  if (sent) toast({ title: t("core.organizationEmail.sentAgain") });
}

async function confirm() {
  clearErrors();
  busy.value = true;
  try {
    show(await DefaultService.confirmOrganizationEmail({ code: code.value }));
    fillForm();
    toast({ title: t("core.organizationEmail.confirmed") });
  } catch (e) {
    codeError.value = refusalOf(e)?.words ?? "";
    void focus("code");
  } finally {
    busy.value = false;
  }
}

async function backToPlatform() {
  const confirmed = await dialog({
    title: t("core.organizationEmail.reset"),
    message: t("core.organizationEmail.resetConfirm", {
      from: settings.value!.platformFrom,
    }),
    ok: t("core.organizationEmail.reset"),
  });
  if (!confirmed) return;
  busy.value = true;
  try {
    await DefaultService.deleteOrganizationEmail();
    show(await DefaultService.getOrganizationEmail());
    editing.value = false;
  } catch (e) {
    handleError(e);
  } finally {
    busy.value = false;
  }
}

async function save(
  field: "replyTo" | "dailyMax" | "accountEmails",
  value: string | number | boolean
) {
  clearErrors();
  busy.value = true;
  try {
    show(await DefaultService.updateOrganizationEmail({ [field]: value }));
    toast({ title: t("core.organizationEmail.saved") });
  } catch (e) {
    errors[field] = refusalOf(e)?.words;
  } finally {
    busy.value = false;
  }
}

const saveReplyTo = () => save("replyTo", replyTo.value);

function saveDailyMax() {
  const given = String(dailyMax.value).trim();
  if (given && !/^[1-9]\d*$/.test(given)) {
    clearErrors();
    errors.dailyMax = t("core.organizationEmail.refusals.daily_max_invalid");
    return;
  }
  void save("dailyMax", Number(given));
}

async function load() {
  try {
    show(await DefaultService.getOrganizationEmail());
    fillForm();
  } catch (e) {
    failed.value =
      e instanceof ApiError && e.status === 403 ? "forbidden" : "failed";
  }
}

onMounted(load);
</script>
