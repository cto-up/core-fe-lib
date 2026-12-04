<template>
  <div class="container mx-auto p-4 md:p-6">
    <div class="max-w-5xl space-y-6">
      <div>
        <h2 class="text-3xl font-bold tracking-tight">
          {{ $t("core.mailSender.title") }}
        </h2>
        <p class="mt-1 text-muted-foreground">
          {{ $t("core.mailSender.subtitle") }}
        </p>
      </div>

      <p v-if="failed" role="alert" class="text-error">
        {{ $t("core.mailSender.failed") }}
      </p>
      <p v-else-if="!sender" class="text-muted-foreground">
        {{ $t("core.mailSender.loading") }}
      </p>

      <template v-else>
        <Card
          class="border"
          :class="sender.stopped && 'border-error'"
          data-testid="mail-sender-state"
        >
          <CardContent
            class="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="flex items-start gap-3">
              <component
                :is="sender.stopped ? OctagonX : MailCheck"
                class="mt-0.5 h-5 w-5 shrink-0"
                :class="sender.stopped ? 'text-error' : 'text-success'"
                aria-hidden="true"
              />
              <div>
                <p class="font-medium">{{ stateLine }}</p>
                <p class="text-sm text-muted-foreground">
                  {{
                    $t(
                      sender.stopped
                        ? "core.mailSender.stoppedMeans"
                        : "core.mailSender.openMeans"
                    )
                  }}
                </p>
              </div>
            </div>
            <Button
              :variant="sender.stopped ? 'default' : 'outline'"
              :disabled="saving"
              data-testid="mail-sender-toggle"
              @click="toggle"
            >
              {{
                $t(
                  sender.stopped
                    ? "core.mailSender.open"
                    : "core.mailSender.stop"
                )
              }}
            </Button>
          </CardContent>
        </Card>

        <dl class="grid gap-4 sm:grid-cols-3">
          <div
            v-for="figure in figures"
            :key="figure.label"
            class="rounded-lg border p-4"
          >
            <dt class="text-sm text-muted-foreground">{{ figure.label }}</dt>
            <dd class="mt-1 text-2xl font-semibold tabular-nums">
              {{ figure.value }}
            </dd>
            <dd v-if="figure.hint" class="text-sm text-muted-foreground">
              {{ figure.hint }}
            </dd>
          </div>
        </dl>

        <Card
          v-for="table in tables"
          :key="table.title"
          class="overflow-x-auto border"
        >
          <CardContent class="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{{ table.title }}</TableHead>
                  <TableHead class="text-right">
                    {{ $t("core.mailSender.sent") }}
                  </TableHead>
                  <TableHead class="text-right">
                    {{ $t("core.mailSender.bounced") }}
                  </TableHead>
                  <TableHead class="text-right">
                    {{ $t("core.mailSender.complained") }}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in table.rows" :key="row.id">
                  <TableCell>{{ table.label(row) }}</TableCell>
                  <TableCell class="text-right tabular-nums">
                    {{ count(row.sent) }}
                  </TableCell>
                  <TableCell class="text-right tabular-nums">
                    {{ count(row.bounced) }}
                  </TableCell>
                  <TableCell class="text-right tabular-nums">
                    {{ count(row.complained) }}
                  </TableCell>
                </TableRow>
                <TableRow v-if="table.rows.length === 0">
                  <TableCell
                    colspan="4"
                    class="py-8 text-center text-muted-foreground"
                  >
                    {{ $t("core.mailSender.empty") }}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { MailCheck, OctagonX } from "lucide-vue-next";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import type { MailSender } from "../../openapi/core/models/MailSender";
import type { MailSenderGroup } from "../../openapi/core/models/MailSenderGroup";
import { useDialog } from "../composables/useDialog";
import { useErrors } from "../composables/useErrors";
import { emailKindLabel } from "../composables/emailLabels";

const { t, te, locale } = useI18n();
const { dialog } = useDialog();
const { handleError } = useErrors();

const sender = ref<MailSender | null>(null);
const failed = ref(false);
const saving = ref(false);

const count = (n: number) => n.toLocaleString(locale.value);

const rate = (n: number) =>
  (sender.value?.sent7d ? n / sender.value.sent7d : 0).toLocaleString(
    locale.value,
    { style: "percent", maximumFractionDigits: 2 }
  );

const stateLine = computed(() => {
  const s = sender.value!;
  if (!s.stopped) return t("core.mailSender.isOpen");
  return t(`core.mailSender.stoppedBy.${s.stoppedReason}`, {
    date: new Date(s.stoppedAt!).toLocaleString(locale.value, {
      dateStyle: "long",
      timeStyle: "short",
    }),
  });
});

const figures = computed(() => {
  const s = sender.value!;
  return [
    {
      label: t("core.mailSender.sent7d"),
      value: count(s.sent7d),
    },
    {
      label: t("core.mailSender.bounced"),
      value: count(s.bounced7d),
      hint: t("core.mailSender.bounceLimit", { rate: rate(s.bounced7d) }),
    },
    {
      label: t("core.mailSender.complained"),
      value: count(s.complained7d),
      hint: t("core.mailSender.complaintLimit", {
        rate: rate(s.complained7d),
      }),
    },
  ];
});

const tables = computed(() => [
  {
    title: t("core.mailSender.byKind"),
    rows: sender.value!.byKind,
    label: (row: MailSenderGroup) => emailKindLabel(row.id, t, te),
  },
  {
    title: t("core.mailSender.byTenant"),
    rows: sender.value!.byTenant,
    label: (row: MailSenderGroup) =>
      row.name || row.id || t("core.mailSender.noTenant"),
  },
]);

async function toggle() {
  const stop = !sender.value!.stopped;
  const confirmed = await dialog({
    title: t(stop ? "core.mailSender.stop" : "core.mailSender.open"),
    message: t(
      stop ? "core.mailSender.stopConfirm" : "core.mailSender.openConfirm"
    ),
    ok: t(stop ? "core.mailSender.stop" : "core.mailSender.open"),
    destructive: stop,
  });
  if (!confirmed) return;
  saving.value = true;
  try {
    sender.value = await DefaultService.updateMailSender({ stopped: stop });
  } catch (e) {
    handleError(e);
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  try {
    sender.value = await DefaultService.getMailSender();
  } catch {
    failed.value = true;
  }
});
</script>
