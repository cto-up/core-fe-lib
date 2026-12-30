<template>
  <div
    class="h-screen w-screen flex items-center justify-center bg-background/50"
  >
    <AppBackground />
    <SigninForm v-bind="props" />
  </div>
</template>

<script setup lang="ts">
import AppBackground from "../primitives/AppBackground.vue";
import type { SsoDiscover } from "../../authentication/core/sso";
import SigninForm from "./SigninForm.vue";

// Prop docs live on SigninForm.
const props = defineProps<{
  recoveryPath?: string;
  signupPath?: string;
  continuePath?: string;
  socialReturnPath?: string;
  socialPrompt?: string;
  discover?: SsoDiscover;
}>();
</script>
