<script setup lang="ts">
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Eye, EyeOff, Lock } from "lucide-vue-next";

interface Props {
  modelValue: string;
  id?: string;
  label?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  autocomplete?: string;
}

withDefaults(defineProps<Props>(), {
  id: "password",
  label: "Password",
  placeholder: "Enter password",
  required: false,
  error: "",
  autocomplete: undefined,
});

const emit = defineEmits(["update:modelValue"]);

const { t } = useI18n({ useScope: "global" });
const isPasswordVisible = ref(false);

const toggleVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value;
};
</script>

<template>
  <div class="grid gap-2">
    <Label :for="id">
      {{ label }}
    </Label>

    <div class="relative">
      <Lock
        class="pointer-events-none absolute left-2.5 top-2.5 z-10 h-4 w-4 text-muted-foreground"
      />

      <Input
        :id="id"
        :type="isPasswordVisible ? 'text' : 'password'"
        :model-value="modelValue"
        :required="required"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :class="[
          'pl-9 pr-9',
          error ? 'border-error focus-visible:ring-error' : '',
        ]"
        @update:model-value="emit('update:modelValue', String($event))"
      />

      <!-- Named, reachable by Tab, a 28 px target (office#693). -->
      <button
        type="button"
        class="absolute right-1 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="
          isPasswordVisible ? t('auth.hidePassword') : t('auth.showPassword')
        "
        :aria-pressed="isPasswordVisible"
        @click="toggleVisibility"
      >
        <Eye v-if="!isPasswordVisible" class="h-4 w-4" />
        <EyeOff v-else class="h-4 w-4" />
      </button>
    </div>

    <p v-if="error" class="text-xs font-medium text-error">
      {{ error }}
    </p>
  </div>
</template>
