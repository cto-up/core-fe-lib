<template>
  <div class="container mx-auto p-6">
    <Card class="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{{ t("core.userProfile.title") }}</CardTitle>
      </CardHeader>
      <CardContent>
        <form class="space-y-6" @submit.prevent="onSubmit">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-4">
              <!-- Name Field -->
              <div class="space-y-2">
                <Label for="name">{{
                  t("core.userProfile.fields.name")
                }}</Label>
                <Input
                  id="name"
                  v-model="profile.name"
                  :class="{ 'border-error': (v$ as any).name.$error }"
                />
                <p v-if="(v$ as any).name.$error" class="text-sm text-error">
                  Field required & max length 100
                </p>
              </div>

              <!-- Title Field -->
              <div class="space-y-2">
                <Label for="title">{{
                  t("core.userProfile.fields.title")
                }}</Label>
                <Input id="title" v-model="profile.title" maxlength="100" />
              </div>

              <!-- About Field -->
              <div class="space-y-2">
                <Label for="about">{{
                  t("core.userProfile.fields.about")
                }}</Label>
                <Textarea id="about" v-model="profile.about" maxlength="2000" />
              </div>

              <!-- Interests Field -->
              <div class="space-y-2">
                <Label for="interests">{{
                  t("core.userProfile.fields.interests")
                }}</Label>
                <MultiSelect
                  :max-length="100"
                  v-model="profile.interests"
                  :options="[]"
                  placeholder="Add interests"
                />
              </div>

              <!-- Skills Field -->
              <div class="space-y-2">
                <Label for="skills">{{
                  t("core.userProfile.fields.skills")
                }}</Label>
                <MultiSelect
                  :max-length="100"
                  v-model="profile.skills"
                  :options="[]"
                  placeholder="Add skills"
                />
              </div>

              <div class="space-y-2">
                <Label>{{ t("core.userProfile.fields.timeZone") }}</Label>
                <div class="flex items-center justify-between gap-2">
                  <span data-test="time-zone">{{ timeZoneLabel }}</span>
                  <Popover v-model:open="zonePickerOpen">
                    <PopoverTrigger as-child>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        data-test="time-zone-change"
                      >
                        {{ t("core.userProfile.timeZone.change") }}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-72 p-0">
                      <Command>
                        <CommandInput
                          :placeholder="t('core.userProfile.timeZone.search')"
                        />
                        <CommandEmpty>
                          {{ t("core.userProfile.timeZone.empty") }}
                        </CommandEmpty>
                        <CommandList>
                          <CommandGroup>
                            <CommandItem
                              :value="t('core.userProfile.timeZone.automatic')"
                              @select="pickTimeZone()"
                            >
                              {{ t("core.userProfile.timeZone.automatic") }}
                            </CommandItem>
                            <CommandItem
                              v-for="zone in zones"
                              :key="zone"
                              :value="zone"
                              @select="pickTimeZone(zone)"
                            >
                              {{ zone }}
                            </CommandItem>
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            </div>

            <div class="space-y-4">
              <!-- Image Uploader -->
              <BUploader
                accept="image/png,image/jpeg,image/webp"
                :max-file-size="5 * 1024 * 1024"
                :aspect-ratio="1"
                :post-end-point="postEndPoint"
                :get-end-point="getUserPictureURL()"
                :image-mode="true"
                @uploaded-with-uri="getUserPictureURL"
              />

              <!-- Social Networks Field -->
              <div class="space-y-2">
                <Label for="socialMedias">{{
                  t("core.userProfile.fields.socialNetworks")
                }}</Label>
                <MultiSelect
                  :max-length="100"
                  v-model="profile.socialMedias"
                  :options="[]"
                  placeholder="Add social links"
                />
              </div>
            </div>
          </div>

          <!-- Save Button -->
          <div class="flex justify-end pt-4">
            <Button type="submit" :disabled="loading">
              <Save class="mr-2 h-4 w-4" />
              {{ t("actions.save") }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import BUploader from "../primitives/BUploader.vue";
import { required, maxLength } from "@vuelidate/validators";
import { computed, onMounted, reactive, ref } from "vue";
import { useToast } from "../ui/toast/use-toast";
import useVuelidate from "@vuelidate/core";
import { DefaultService } from "../../openapi/core/services/DefaultService";
import { type UserProfileSchema } from "../../openapi/core/models/UserProfileSchema";
import { MeService } from "../../openapi/core/services/MeService";
import { type MeTimeZone } from "../../openapi/core/models/MeTimeZone";
import { browserTimeZone } from "../composables/useDetectTimeZone";
import useLoggedUser from "../composables/useLoggedUser";
import { useI18n } from "vue-i18n";
import { useUserStore } from "../../stores/user-store";
import { useErrors } from "../composables/useErrors";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Textarea } from "../ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command";
import MultiSelect from "../ui/multi-select/MultiSelect.vue"; // Assuming a custom MultiSelect component
import { Save } from "lucide-vue-next";

const { toast } = useToast();
const { handleError } = useErrors();

const profile = reactive({
  name: "",
  title: "",
  about: "",
  pictureURL: "",
  backgroundPictureURL: "",
  interests: [] as string[],
  skills: [] as string[],
  socialMedias: [] as string[],
} as UserProfileSchema);

const userStore = useUserStore();
const postEndPoint = `${import.meta.env.VITE_HTTP_API}/api/v1/me/profile/picture`;
const { getUserPictureURL } = useLoggedUser();

const loading = ref(false);

const timeZone = ref<MeTimeZone>({ automatic: true });
const zonePickerOpen = ref(false);
// Intl.supportedValuesOf is ES2022; consumers may compile against an older lib.
const zones =
  (
    Intl as unknown as { supportedValuesOf?: (key: "timeZone") => string[] }
  ).supportedValuesOf?.("timeZone") ?? [];

onMounted(() => {
  loading.value = true;
  DefaultService.getMeProfile()
    .then((data) => {
      Object.assign(profile, data);
      timeZone.value = {
        timeZone: data.timeZone,
        automatic: data.timeZoneAutomatic ?? true,
      };
    })
    .catch((err) => {
      handleError(err);
    })
    .finally(() => {
      loading.value = false;
    });
});

const rules = {
  name: { required, $autoDirty: true, maxLength: maxLength(100) },
};

const v$ = useVuelidate(rules, profile as UserProfileSchema);
const { t } = useI18n();

const timeZoneLabel = computed(() => {
  const { timeZone: zone, automatic } = timeZone.value;
  if (!automatic) return zone;
  const label = t("core.userProfile.timeZone.automatic");
  return zone ? `${label} · ${zone}` : label;
});

// No zone means Automatic, sent with the browser's zone.
const pickTimeZone = async (zone?: string) => {
  try {
    timeZone.value = await MeService.updateMeTimeZone(
      zone
        ? { timeZone: zone, automatic: false }
        : { timeZone: browserTimeZone(), automatic: true }
    );
    zonePickerOpen.value = false;
    toast({ title: t("core.userProfile.timeZone.saved"), variant: "default" });
  } catch (err) {
    handleError(err);
  }
};

const onSubmit = async () => {
  const isFormCorrect = await v$.value.$validate();
  // you can show some extra alert to the user or just leave each field to show it's `$errors`.
  if (!isFormCorrect) {
    toast({
      title: "Invalid form validation",
      variant: "destructive",
    });
    return;
  }
  loading.value = true;

  try {
    await DefaultService.updateMeProfile({ ...profile });
    toast({
      title: t("actions.saved"),
      variant: "default",
    });
    // set user name in store
    if (userStore.user) {
      userStore.setUser({
        ...userStore.user,
        name: profile.name,
        roles: userStore.user.roles ?? [],
      });
    }
  } catch (err) {
    handleError(err);
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped></style>
