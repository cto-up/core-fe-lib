<template>
  <div class="space-y-2">
    <p :id="`${uid}-title`" class="break-words text-sm font-medium">
      {{ label }}
    </p>
    <p
      v-if="lostTarget"
      class="text-sm text-error"
      role="alert"
      data-testid="leave-target-gone"
    >
      {{ t("core.organizations.leave.targetGone", { name: lostTarget }) }}
    </p>
    <RadioGroup
      :model-value="decision?.action ?? ''"
      :aria-labelledby="`${uid}-title`"
      class="gap-3"
      @update:model-value="choose"
    >
      <div
        v-if="canTransfer"
        class="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <span class="flex shrink-0 items-center gap-2">
          <RadioGroupItem :id="`${uid}-transfer`" value="transfer" />
          <Label
            :id="`${uid}-give`"
            :for="`${uid}-transfer`"
            class="flex min-h-6 items-center font-normal"
          >
            {{ t("core.organizations.leave.giveTo") }}
          </Label>
        </span>
        <Popover v-model:open="open">
          <PopoverTrigger as-child>
            <Button
              variant="outline"
              class="h-10 w-full min-w-0 justify-start gap-2 font-normal sm:flex-1"
              :aria-labelledby="`${uid}-give ${uid}-person`"
              data-testid="leave-target"
            >
              <span
                v-if="target"
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold before:content-[attr(data-initials)]"
                :data-initials="initials(target.name)"
                aria-hidden="true"
              />
              <span
                :id="`${uid}-person`"
                class="truncate"
                :class="{ 'text-muted-foreground': !target }"
              >
                {{ target?.name ?? t("core.organizations.leave.findPerson") }}
              </span>
              <ChevronsUpDown
                class="ml-auto h-4 w-4 shrink-0 text-muted-foreground"
              />
            </Button>
          </PopoverTrigger>
          <PopoverContent class="w-72 p-0" align="start">
            <!-- The list is a layer of its own that keeps Esc for itself. -->
            <Command @keydown.esc.stop.prevent="open = false">
              <CommandInput
                :placeholder="t('core.organizations.leave.findPerson')"
              />
              <CommandList>
                <CommandEmpty>
                  {{ t("core.organizations.leave.noPerson") }}
                </CommandEmpty>
                <CommandGroup>
                  <CommandItem
                    v-for="person in targets"
                    :key="person.userId"
                    :value="`${person.name} ${person.userId}`"
                    class="min-h-10 gap-2"
                    :data-testid="`leave-target-${person.userId}`"
                    @select="pick(person.userId)"
                  >
                    <span
                      class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold before:content-[attr(data-initials)]"
                      :data-initials="initials(person.name)"
                      aria-hidden="true"
                    />
                    <span class="truncate">{{ person.name }}</span>
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
      <div v-for="action in otherActions" :key="action">
        <span class="flex items-center gap-2">
          <RadioGroupItem
            :id="`${uid}-${action}`"
            :value="action"
            :aria-describedby="
              action === 'keep' && impact.keepNote ? `${uid}-note` : undefined
            "
          />
          <Label
            :for="`${uid}-${action}`"
            class="flex min-h-6 items-center font-normal"
          >
            {{
              action === "keep"
                ? t("core.organizations.leave.keepAsIs")
                : t(`core.organizations.leave.actions.${action}`)
            }}
          </Label>
        </span>
        <p
          v-if="action === 'keep' && impact.keepNote"
          :id="`${uid}-note`"
          class="pl-6 text-sm text-muted-foreground"
        >
          {{
            date
              ? t("core.organizations.leave.afterDate", {
                  date,
                  note: impact.keepNote,
                })
              : impact.keepNote
          }}
        </p>
      </div>
    </RadioGroup>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { ChevronsUpDown } from "lucide-vue-next";

import { Button } from "../ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import { Label } from "../ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import type { LeaveImpact } from "../../openapi/core/models/LeaveImpact";
import { LeaveDecision } from "../../openapi/core/models/LeaveDecision";

/**
 * One decision of a leave whose module says who may take the work over
 * (`impact.targets`): a person is chosen by name, the suggested one first.
 * `date` is when the person's data is deleted, for the note under "keep".
 */
type Answer = { action: LeaveDecision["action"]; targetUserId?: string };

const props = defineProps<{
  impact: LeaveImpact;
  label: string;
  date?: string;
}>();
const decision = defineModel<Answer | undefined>({ required: true });

const { t } = useI18n();
const uid = useId();
const open = ref(false);
const lostTarget = ref("");
const targetName = ref("");

const targets = computed(() => props.impact.targets ?? []);
const actions = computed(() => props.impact.actions ?? []);
const canTransfer = computed(
  () => actions.value.includes("transfer") && targets.value.length > 0
);
const otherActions = computed(() =>
  actions.value.filter((a) => a !== "transfer")
);
const target = computed(() =>
  targets.value.find((p) => p.userId === decision.value?.targetUserId)
);

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return ends
    .map((w) => [...w][0] ?? "")
    .join("")
    .toUpperCase();
}

// The person chosen stays chosen while "keep" is tried.
function choose(action: string) {
  lostTarget.value = "";
  decision.value = {
    action: action as Answer["action"],
    targetUserId: decision.value?.targetUserId,
  };
  if (action === "transfer" && !target.value) open.value = true;
}

function pick(userId: string) {
  open.value = false;
  lostTarget.value = "";
  decision.value = {
    action: LeaveDecision.action.TRANSFER,
    targetUserId: userId,
  };
}

function firstAnswer(): Answer | undefined {
  const suggested = targets.value.find((p) => p.suggested);
  if (canTransfer.value && suggested)
    return {
      action: LeaveDecision.action.TRANSFER,
      targetUserId: suggested.userId,
    };
  if (!canTransfer.value && actions.value.includes("keep"))
    return { action: LeaveDecision.action.KEEP };
  return undefined;
}

watch(target, (now) => {
  if (now) targetName.value = now.name;
});

// A refused leave brings the current people: an answer that names somebody who
// left is asked again, never replaced in silence.
watch(
  targets,
  () => {
    if (!decision.value) {
      decision.value = firstAnswer();
    } else if (decision.value.targetUserId && !target.value) {
      if (decision.value.action === "transfer") {
        lostTarget.value = targetName.value;
        decision.value = undefined;
      } else {
        decision.value = { action: decision.value.action };
      }
    }
  },
  { immediate: true }
);
</script>
