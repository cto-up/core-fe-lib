<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" class="flex items-center gap-2 h-11 md:h-10">
        <slot name="avatar" />
        <span v-if="email" class="hidden md:flex flex-col items-start">
          <p class="text-sm font-medium">{{ email }}</p>
        </span>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="w-56" align="end">
      <DropdownMenuItem v-if="roles && roles.length">
        <span class="md:flex items-start">
          <div class="flex gap-1">
            <Badge
              v-for="role in roles"
              :key="role"
              variant="secondary"
              class="text-xs"
            >
              {{ role }}
            </Badge>
          </div>
        </span>
      </DropdownMenuItem>
      <template v-if="showTheme || showLanguage">
        <DropdownMenuSeparator v-if="roles && roles.length" />
        <DropdownMenuSub v-if="showTheme">
          <DropdownMenuSubTrigger data-test="user-menu-theme">
            <component :is="themeIcons[themePreference]" class="mr-2 h-4 w-4" />
            {{ t("layout.header.theme") }}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              :model-value="themePreference"
              @update:model-value="
                $emit('update:themePreference', $event as ThemePreference)
              "
            >
              <DropdownMenuRadioItem
                v-for="option in THEMES"
                :key="option"
                :value="option"
                :data-test="`user-menu-theme-${option}`"
                class="min-h-11 md:min-h-0"
              >
                <component :is="themeIcons[option]" class="mr-2 h-4 w-4" />
                {{ t(`layout.header.themeOptions.${option}`) }}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub v-if="showLanguage">
          <DropdownMenuSubTrigger data-test="user-menu-language">
            <Languages class="mr-2 h-4 w-4" />
            {{ t("layout.header.language") }}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              :model-value="locale"
              @update:model-value="void switchLocale($event as string)"
            >
              <DropdownMenuRadioItem
                v-for="option in localeOptions"
                :key="option.value"
                :value="option.value"
                :data-test="`user-menu-language-${option.value}`"
                class="min-h-11 md:min-h-0"
              >
                {{ option.label }}
              </DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </template>
      <DropdownMenuSeparator
        v-if="
          ((roles && roles.length) || showTheme || showLanguage) && items.length
        "
      />
      <DropdownMenuItem
        v-for="(item, i) in items"
        :key="i"
        @click="item.action"
      >
        <component :is="item.icon" v-if="item.icon" class="mr-2 h-4 w-4" />
        {{ item.label }}
      </DropdownMenuItem>
      <DropdownMenuSeparator v-if="items.length && signOutLabel" />
      <DropdownMenuItem v-if="signOutLabel" @click="$emit('sign-out')">
        <LogOut class="mr-2 h-4 w-4" />
        {{ signOutLabel }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<script lang="ts" setup>
import { type Component } from "vue";
import { useI18n } from "vue-i18n";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Languages, LogOut, Monitor, Moon, Sun } from "lucide-vue-next";
import { useLocaleSwitch } from "../composables/useLocaleSwitch";
import type { ThemePreference } from "../theme-preference";

export interface UserMenuItem {
  icon?: Component;
  label: string;
  action: () => void;
}

/**
 * Common SaaS user dropdown: avatar (via slot) + email + role badges + custom
 * menu items + sign-out. Everything that varies between apps is injected:
 *
 *   <AppUserMenu
 *     :email="user.email"
 *     :roles="user.roles"
 *     :items="[
 *       { icon: User,   label: t('account'),  action: goToProfile },
 *       { icon: Shield, label: t('security'), action: goToSecurity },
 *     ]"
 *     :sign-out-label="t('signout')"
 *     @sign-out="signMeOut"
 *   >
 *     <template #avatar>
 *       <Avatar><AvatarImage :src="pictureURL" /></Avatar>
 *     </template>
 *   </AppUserMenu>
 *
 * `show-theme` and `show-language` add the Theme and Language submenus.
 */
withDefaults(
  defineProps<{
    email?: string;
    roles?: string[];
    items: UserMenuItem[];
    signOutLabel?: string;
    /** Theme and Language submenus, for a signed-in user's navbar (#907). */
    showTheme?: boolean;
    showLanguage?: boolean;
    themePreference?: ThemePreference;
  }>(),
  {
    email: undefined,
    roles: undefined,
    signOutLabel: undefined,
    showTheme: false,
    showLanguage: false,
    themePreference: "system",
  }
);

defineEmits<{
  "sign-out": [];
  "update:themePreference": [value: ThemePreference];
}>();

const { t } = useI18n({ useScope: "global" });
const { locale, localeOptions, switchLocale } = useLocaleSwitch();

const THEMES: ThemePreference[] = ["light", "dark", "system"];
const themeIcons = { light: Sun, dark: Moon, system: Monitor };
</script>
