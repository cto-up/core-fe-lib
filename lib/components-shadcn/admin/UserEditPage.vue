<template>
  <div class="container mx-auto p-6">
    <Card class="form max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>
          {{
            isNew
              ? $t("core.user.detail.addUser")
              : $t("core.user.detail.title")
          }}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form class="space-y-6" @submit.prevent="onSubmit">
          <!-- Email Input with Check Button (for new users) -->
          <div v-if="isNew" class="space-y-2">
            <Label for="email">{{ $t("core.user.fields.email") }}</Label>
            <div class="flex gap-2">
              <Input
                id="email"
                v-model="emailInput"
                type="email"
                :disabled="checking || userChecked"
                :placeholder="$t('core.user.messages.emailPlaceholder')"
                class="flex-1"
              />
              <Button
                type="button"
                :disabled="!emailInput || checking || userChecked"
                variant="outline"
                @click="checkUserExists"
              >
                {{
                  checking
                    ? $t("core.user.actions.checking")
                    : $t("core.user.actions.checkEmail")
                }}
              </Button>
            </div>
          </div>

          <!-- User Found - Add to Tenant Alert -->
          <Alert
            v-if="isNew && userExists && !userExists.isMemberOfCurrentTenant"
            class="border-success/50 bg-success/10"
          >
            <CheckCircle class="h-4 w-4 text-success" />
            <AlertTitle>
              {{
                $t("core.user.messages.userFound", { name: userExists.name })
              }}
            </AlertTitle>
            <AlertDescription>
              {{
                $t("core.user.messages.userFoundDescription", {
                  count: userExists.tenantCount,
                })
              }}
            </AlertDescription>
          </Alert>

          <!-- User Already Member Alert -->
          <Alert
            v-if="isNew && userExists?.isMemberOfCurrentTenant"
            variant="destructive"
          >
            <AlertCircle class="h-4 w-4" />
            <AlertTitle>
              {{ $t("core.user.messages.alreadyMember") }}
            </AlertTitle>
            <AlertDescription>
              {{ $t("core.user.messages.alreadyMemberDescription") }}
              <router-link
                :to="`${editUserPathPrefix}/${userExists.id}`"
                class="underline ml-1"
              >
                {{ $t("core.user.messages.editUser") }}
              </router-link>
            </AlertDescription>
          </Alert>

          <!-- User Not Found - Create New Alert -->
          <Alert
            v-if="isNew && userChecked && !userExists"
            class="border-primary/40 bg-primary/5"
          >
            <Info class="h-4 w-4 text-primary" />
            <AlertTitle>
              {{ $t("core.user.messages.userNotFound") }}
            </AlertTitle>
            <AlertDescription>
              {{ $t("core.user.messages.userNotFoundDescription") }}
            </AlertDescription>
          </Alert>

          <!-- Name Field -->
          <div
            v-if="
              !isNew || (userChecked && !userExists?.isMemberOfCurrentTenant)
            "
            class="space-y-2"
          >
            <Label for="name">{{ $t("core.user.fields.name") }}</Label>
            <Input
              id="name"
              v-model="user.name"
              :disabled="userExists !== null"
              :placeholder="userExists ? $t('core.user.fields.noName') : ''"
              :class="{ 'border-error': (v$ as any).name.$error }"
              @keydown.enter.prevent
            />
            <p v-if="(v$ as any).name.$error" class="text-sm text-error">
              {{ $t("core.user.validation.nameRequired") }}
            </p>
          </div>

          <!-- Email Display (for existing users) -->
          <div v-if="!isNew" class="space-y-2">
            <Label for="email-display">{{
              $t("core.user.fields.email")
            }}</Label>
            <Input
              id="email-display"
              v-model="user.email"
              disabled
              class="bg-muted"
            />
          </div>
          <!-- Global Roles -->
          <div v-if="!isTenantSubdomain()" class="space-y-2">
            <Label>{{ $t("core.user.fields.globalRoles") }}</Label>
            <div class="flex items-center space-x-2">
              <Checkbox
                id="superAdmin"
                v-model:checked="isSuperAdmin"
                :disabled="disabled"
              />
              <Label for="superAdmin" class="font-normal">
                {{ $t("core.role.superAdmin") }} -
                {{ $t("core.user.roleDescriptions.superAdmin") }}
              </Label>
            </div>
            <div class="flex items-center space-x-2">
              <Checkbox
                id="roleAdmin"
                v-model:checked="isAdmin"
                :disabled="disabled"
              />
              <Label for="roleAdmin" class="font-normal">
                {{ $t("core.role.admin") }} -
                {{ $t("core.user.roleDescriptions.admin") }}
              </Label>
            </div>
          </div>

          <!-- Tenant Roles (Multiple Selection) -->
          <div
            v-if="
              !isNew || (userChecked && !userExists?.isMemberOfCurrentTenant)
            "
            class="space-y-3"
          >
            <Label>{{ $t("core.user.fields.tenantRoles") }}</Label>
            <div class="space-y-2">
              <div class="flex items-center space-x-2">
                <Checkbox
                  id="roleCustomerAdmin"
                  v-model:checked="isCustomerAdmin"
                  :disabled="disabled"
                />
                <Label for="roleCustomerAdmin" class="font-normal">
                  {{ $t("core.role.customer_admin") }} -
                  {{ $t("core.user.roleDescriptions.customerAdmin") }}
                </Label>
              </div>
              <div class="flex items-center space-x-2">
                <Checkbox
                  id="roleUser"
                  v-model:checked="isUser"
                  :disabled="disabled"
                />
                <Label for="roleUser" class="font-normal">
                  {{ $t("core.role.user") }} -
                  {{ $t("core.user.roleDescriptions.user") }}
                </Label>
              </div>
            </div>
            <p class="text-sm text-muted-foreground">
              {{ $t("core.user.validation.rolesRequired") }}
            </p>
          </div>
          <!-- Wraps tidily on a phone; the menu only for an existing user
               (office#692). -->
          <div class="flex flex-wrap items-center gap-2 pt-4">
            <Switch
              v-if="!isNew"
              class="mr-auto basis-full sm:basis-auto"
              :label="$t('core.user.status.enabled')"
              :disable="disabled"
              :checked="!user.disabled"
              @update:checked="onEnabledChange"
            />
            <Button
              type="button"
              variant="outline"
              :disabled="loading"
              @click="backToUserList"
            >
              {{ $t("actions.backToList") }}
            </Button>
            <Button
              type="submit"
              :disabled="
                loading ||
                (isNew && !userChecked) ||
                userExists?.isMemberOfCurrentTenant
              "
              class="flex items-center"
            >
              <Save class="mr-2 h-4 w-4" />
              {{ getSaveButtonText() }}
            </Button>
            <MemberDataRightsMenu
              v-if="!isNew && isTenantSubdomain()"
              :member="{ id: user.id, name: user.name }"
              :disabled="loading || !user.id"
              @left="backToUserList"
            >
              <DropdownMenuItem
                :disabled="loading || !user.id"
                @click="requestPasswordResetByAdmin"
              >
                {{ $t("actions.requestPasswordReset") }}
              </DropdownMenuItem>
            </MemberDataRightsMenu>
            <DropdownMenu v-else-if="!isNew">
              <DropdownMenuTrigger as-child>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  :disabled="loading || !user.id"
                  :title="$t('actions.more')"
                >
                  <MoreVertical class="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  :disabled="loading || !user.id"
                  @click="requestPasswordResetByAdmin"
                >
                  {{ $t("actions.requestPasswordReset") }}
                </DropdownMenuItem>
                <DropdownMenuItem
                  :disabled="loading || !user.id"
                  class="text-destructive focus:text-destructive"
                  @click="deleteUser"
                >
                  <Trash2 class="mr-2 h-4 w-4" />
                  {{ $t("actions.delete") }}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, provide } from "vue";
import { useRoute } from "vue-router";
import { useUrl } from "../../composables/useUrl";
import { useUser } from "../composables/useUser";
import { useErrors } from "../composables/useErrors";

withDefaults(defineProps<{ editUserPathPrefix?: string }>(), {
  editUserPathPrefix: "/admin/users",
});
import { DefaultService, UserActionSchema } from "../../openapi/core";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Checkbox } from "../ui/checkbox";
import { Switch } from "../ui/switch";
import { Button } from "../ui/button";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  Save,
  MoreVertical,
  Trash2,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-vue-next";
import MemberDataRightsMenu from "./MemberDataRightsMenu.vue";
import { useToast } from "../ui/toast";
import { useI18n } from "vue-i18n";

const { toast } = useToast();
const { t } = useI18n();
const { handleError } = useErrors();
const {
  user,
  isNew,
  isAdmin,
  isCustomerAdmin,
  isUser,
  isSuperAdmin,
  loading,
  emailInput,
  checking,
  userChecked,
  userExists,
  checkUserExists,
  saveUser,
  deleteUser,
  fetchUser,
  requestPasswordResetByAdmin,
  backToUserList,
  getSaveButtonText,
  v$,
} = useUser();

const { isTenantSubdomain } = useUrl();
// Create a ref to track if all components are ready to save
const componentsReadyToSave = ref(true);
// Extension components register a callback here; it is invoked twice per submit,
// once to validate and once to save. `ref([])` alone infers never[], which made
// both the registration and the two calls below untyped.
type SaveCallback = (phase: "validate" | "save") => void | Promise<void>;
const saveCallbacks = ref<SaveCallback[]>([]);

// Provide a method for child components to register their save callbacks
provide("registerSaveCallback", (callback: SaveCallback) => {
  saveCallbacks.value.push(callback);
});

// Provide a method for child components to report save readiness
provide("setComponentReadiness", (isReady: boolean) => {
  if (!isReady) {
    componentsReadyToSave.value = false;
  }
});
const onSubmit = async () => {
  // Reset readiness state
  componentsReadyToSave.value = true;

  // Notify all components to validate their data
  // Each component should call setComponentReadiness(false) if validation fails
  await Promise.all(
    saveCallbacks.value.map((callback) => callback("validate"))
  );

  // Only proceed if all components are ready
  if (componentsReadyToSave.value) {
    // First save the main user data
    await saveUser();

    // Then tell all extension components to save their data
    await Promise.all(saveCallbacks.value.map((callback) => callback("save")));
  }
};

// ?email= prefills the add-user form, so a page that found an unknown email
// can hand it over (lms "Add to academy").
const route = useRoute();

onMounted(() => {
  const prefill = route.query.email;
  if (typeof prefill === "string" && !route.params.id)
    emailInput.value = prefill;
  fetchUser()
    .then(() => {
      loading.value = false;
    })
    .catch(() => {
      loading.value = false;
    });
});
const disabled = ref(false);

const onEnabledChange = async (enabled: boolean) => {
  disabled.value = true;
  await DefaultService.updateUserStatus(user.id, {
    name: UserActionSchema.name.DISABLED,
    value: !enabled,
  })
    .then(() => {
      toast({
        title: t("core.user.status.updated"),
        variant: "default",
      });
      user.disabled = !enabled;
    })
    .catch((e) => {
      // The server's refusal (a privilege, a conflict) as words, not the raw
      // ApiError serialized into a toast nobody can read.
      handleError(e);
    })
    .finally(() => {
      disabled.value = false;
    });
};
</script>
