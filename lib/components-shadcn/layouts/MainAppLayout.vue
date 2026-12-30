<template>
  <!-- `--app-nav-shift` is how far a viewport-filling pane may pull itself UP to
       reclaim the strip `main` reserves for the top bar, once that bar has slid
       away on scroll. A document-scrolled page ignores it: its content scrolls
       past the strip like everything else. A page whose OWN inner element
       scrolls never moves the strip, so without this it stays on screen as an
       empty band under the hidden bar. -->
  <div
    class="min-h-screen"
    :style="{ '--app-nav-shift': navHidden ? '-4rem' : '0px' }"
  >
    <AppBackground />

    <!-- Sidebar -->
    <AppMainSidebar
      v-model:mobile-open="mobileSidebarOpen"
      :visible="userStore.isLogged && userStore.hasRole"
      :sidebar-width="appStore.wrapperLeftOffset"
      :sidebar-expanded="appStore.sidebarExpand"
      :is-mobile="isMobile"
      :menu-links="nav.menuLinks.value"
      :top-section="nav.topSection.value"
      :trailing-sections="nav.trailingSections.value"
      :sub-groups="nav.subGroups.value"
      :can-access="nav.canAccess"
      :resolve-icon="resolveIcon"
      :version="version"
      :show-help="!!supportConfig"
      :look="sidebarLook"
      :labels="{
        version: t('layout.version'),
        help: t('support.fab'),
        resize: t('layout.sidebar.resize'),
      }"
      @resize="appStore.setSidebarWidth($event)"
      @update:resizing="sidebarResizing = $event"
      @navigate="onNavigate"
      @help="openSupport"
    >
      <!-- A drawing at the foot of the menu, shown while the entries leave
           room for it; "tab" look only. -->
      <template v-if="$slots['sidebar-art']" #art>
        <slot name="sidebar-art" />
      </template>
    </AppMainSidebar>

    <!-- Main Content Area -->
    <div
      class="relative z-10"
      :class="sidebarResizing ? '' : 'transition-all duration-300'"
      :style="{
        marginLeft:
          userStore.isLogged && userStore.hasRole && !isMobile
            ? `${appStore.wrapperLeftOffset}px`
            : '0',
      }"
    >
      <!-- Top Navbar -->
      <AppMainNavbar
        :collapsed="navHidden"
        :inert="navHiddenByRoute || undefined"
        :nav-width="
          userStore.isLogged && userStore.hasRole ? appStore.navWidth : '100%'
        "
        :show-desktop-toggle="
          userStore.isLogged && userStore.hasRole && !isMobile
        "
        :sidebar-expanded="appStore.sidebarExpand"
        :show-mobile-toggle="
          userStore.isLogged && userStore.hasRole && isMobile
        "
        :show-home="!(userStore.isLogged || userStore.hasRole)"
        :home-works-offline="homeWorksOffline"
        :mobile-sidebar-open="mobileSidebarOpen"
        :is-logged-in="userStore.isLogged"
        :theme-preference="appStore.themePreference"
        :user-email="userStore.user?.email"
        :user-roles="userStore.user?.roles"
        :user-menu-items="userMenu.items.value"
        :labels="{
          menu: t('layout.header.menu'),
          home: t('layout.header.home'),
          login: t('layout.header.login'),
          signout: t('layout.userPanel.signout'),
          sidebarToggle: t('layout.sidebar.toggle'),
        }"
        @toggle-sidebar="appStore.toggleSidebar()"
        @toggle-mobile-sidebar="mobileSidebarOpen = !mobileSidebarOpen"
        @go-home="router.push(homePath)"
        @go-signin="router.push(signinPath)"
        @update:theme-preference="appStore.setThemePreference($event)"
        @sign-out="signMeOut"
      >
        <!-- The product's mark beside the sidebar toggle; empty by default. -->
        <template #left-extras>
          <slot name="brand" />
        </template>
        <!-- The product's own header buttons; empty by default. -->
        <template #right-leading>
          <slot name="header-actions" />
        </template>
        <template #avatar>
          <slot name="avatar">
            <Avatar class="h-8 w-8">
              <AvatarImage :src="userPictureURL" crossorigin="anonymous" />
              <AvatarFallback>
                {{ userStore.user?.email?.charAt(0).toUpperCase() }}
              </AvatarFallback>
            </Avatar>
          </slot>
        </template>
      </AppMainNavbar>

      <!-- Page Content. The bottom padding clears the phone tab bar AND the
           home indicator behind it; without it the last card of every list sits
           under the bar and cannot be reached. The top offset is padding, not
           margin: a margin collapses out through min-h-screen and leaves every
           page 4rem taller than the window. -->
      <main
        ref="mainEl"
        :tabindex="autoCloseNav ? -1 : undefined"
        class="pt-16 mx-auto flex flex-col items-center focus:outline-none"
        :class="
          showMobileTabs
            ? 'pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0'
            : ''
        "
      >
        <div
          v-if="showOfflineBanner"
          role="status"
          class="flex w-full items-center justify-center gap-2 border-b border-warning/30 bg-warning/10 px-4 py-2 text-sm text-foreground"
          data-test="shell-offline-banner"
        >
          <CloudOff class="h-4 w-4 shrink-0" aria-hidden="true" />
          {{ t("layout.offline") }}
        </div>
        <NoMailServerBanner />
        <!-- A page is remounted on every path change, unless its route sets
          `meta.reuseView`: then going to another of its params (one page of a
          notebook to the next) keeps it mounted, and the page follows the
          param itself. -->
        <RouterView v-slot="{ Component, route: viewRoute }">
          <component
            :is="Component"
            :key="
              viewRoute.meta?.reuseView
                ? viewRoute.matched[viewRoute.matched.length - 1]?.path
                : viewRoute.path
            "
          />
        </RouterView>
      </main>
    </div>

    <!-- Phone navigation. Opt-in via `mobileTabs`, and only once there is a
         signed-in user with a role to navigate as. -->
    <AppMobileTabBar
      v-if="showMobileTabs"
      :tabs="props.mobileTabs!"
      :label="t('layout.header.menu')"
    />

    <!-- Help & contact — opened from the sidebar's utility entry. Opt-in: only
         apps that pass `support` get it. -->
    <SupportDialog
      v-if="supportConfig"
      v-model:open="supportOpen"
      :config="supportConfig"
      :docs-url="docsUrl"
      :topics="supportTopics"
      :version="version"
      :error-context="supportErrorContext"
    />
  </div>
</template>

<script lang="ts" setup>
import {
  ref,
  computed,
  nextTick,
  watch,
  onMounted,
  onUnmounted,
  type Component,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import {
  User,
  Shield,
  Settings,
  Database,
  ShieldCheck,
  Building2,
  CloudOff,
} from "lucide-vue-next";
import { useUserStore } from "../../stores/user-store";
import { useKratosAuth } from "../../authentication/vue";
import { useUrl } from "../../composables/useUrl";
import { Role } from "../../openapi/core/models/Role";
import { useAppStore } from "../stores/app-store";
import { useAppNav } from "../composables/useAppNav";
import { useHideOnScroll } from "../composables/useHideOnScroll";
import { useShellOfflineBanner } from "../composables/useOfflineBanner";
import NoMailServerBanner from "../primitives/NoMailServerBanner.vue";
import { useAppUserMenu } from "../composables/useAppUserMenu";
import { useSavedPreferences } from "../composables/useSavedPreferences";
import { useRoleRefresh } from "../composables/useRoleRefresh";
import { useShellUserMenu } from "../shell/nav-factory";
import { resolveIcon as resolveIconName } from "../icon-names";
import useLoggedUser from "../composables/useLoggedUser";
import AppMainNavbar from "../primitives/AppMainNavbar.vue";
import AppMainSidebar from "../primitives/AppMainSidebar.vue";
import AppBackground from "../primitives/AppBackground.vue";
import SupportDialog from "../support/SupportDialog.vue";
import { resolveSupportConfig } from "../support/resolveSupportConfig";
import { setErrorReportHandler } from "../support/errorReport";
import type {
  SupportConfigInput,
  SupportErrorContext,
  SupportTopic,
} from "../support/types";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { useToast } from "../ui/toast/use-toast";
import type {
  SidebarTopSection,
  SidebarMenuSection,
  SidebarSubGroup,
} from "../primitives/AppMainSidebar.vue";
import type { MenuLink, SidebarLook } from "../types/menu-link";
import type { UserMenuItem } from "../primitives/AppUserMenu.vue";
import AppMobileTabBar from "../primitives/AppMobileTabBar.vue";
import type { MobileTab } from "../primitives/AppMobileTabBar.vue";

/**
 * The complete SaaS app layout — `AppMainSidebar` + `AppMainNavbar` +
 * `RouterView`. Ships with sensible defaults for every wire-up:
 *
 *   - User dropdown points at `/user/me/profile`, `/user/me/organizations`
 *     and `/user/me/security` (where `me/MeProfilePage`,
 *     `me/OrganizationsPage` and `me/SecuritySettingsPage` are mounted by the
 *     conventional routes).
 *   - Super-admin top section appears on the root domain for super admins,
 *     pointing at `/super-admin/tenants` and `/global-configs`.
 *   - Admin trailing section appears for CUSTOMER_ADMIN+ users, with
 *     users/tenant-profile (base) + tenant-config/client-apps/secrets
 *     (ADMIN-only).
 *   - Sub-groups: ADMIN / MANAGEMENT / REF_DATA — the conventional
 *     linkType markers each module's nav-link factory can set on its
 *     items.
 *
 * Override any of these via the optional `*Factory` props if the host
 * app departs from convention. The only REQUIRED prop is `resolveIcon`
 * (each app supplies its own icon-name → component map).
 */
const props = withDefaults(
  defineProps<{
    /** REQUIRED — host's icon-name → component map. */
    resolveIcon: (name?: string) => Component;
    brandingText?: string;
    homePath?: string;
    /**
     * Set when `homePath` resolves to something that works with no network,
     * so the Home button survives going offline instead of hiding. Consumers
     * that point home at a fetched landing page leave this false.
     */
    homeWorksOffline?: boolean;
    signinPath?: string;
    profilePath?: string;
    securityPath?: string;
    organizationsPath?: string;
    version?: string;
    /** Optional override: factory for the super-admin top section. */
    topSectionFactory?: () => SidebarTopSection | undefined;
    /** Optional override: factory for the tenant-admin trailing section. */
    trailingSectionsFactory?: () => SidebarMenuSection[];
    /** Optional override: factory for the privilege-gated sub-groups. */
    subGroupsFactory?: () => SidebarSubGroup[];
    /** Optional override: factory for the user-menu dropdown items. */
    userMenuItemsFactory?: () => UserMenuItem[];
    /** Optional: extra user-menu items appended after the main list (e.g. a
     *  host-app "Install app" entry). Reactive — recomputed with the menu. */
    extraUserMenuItemsFactory?: () => UserMenuItem[];
    /** Optional transform applied to the assembled module nav links. Host
     *  apps use this to wrap several modules into a single grouped section. */
    menuLinksTransform?: (links: MenuLink[]) => MenuLink[];
    /** The "Help & contact" desk. `true` derives its mailbox from the
     *  deployment's own domain (`contact@`), so one app deployed
     *  to several domains reaches the right desk on each. Pass an object to
     *  override individual fields. Omit and no entry is rendered — apps
     *  without a support desk stay unchanged. */
    support?: SupportConfigInput;
    /** Optional: which desks the support dialog offers. */
    supportTopics?: SupportTopic[];
    /** Home of the documentation, linked in the support dialog. Empty, no link. */
    docsUrl?: string;
    /** Opt-in phone navigation. Pass the app's primary destinations and they
     *  render as a bottom tab bar below `md`, with `main` padded to clear it.
     *  Omit and nothing changes — apps without one keep the drawer alone. */
    mobileTabs?: MobileTab[];
    /** Opt-in: collapse the desktop sidebar once a leaf link is activated, and
     *  move focus to the page. Omit and the sidebar stays open as before. The
     *  phone drawer closes on navigation either way. */
    autoCloseNav?: boolean;
    /** Opt-in: "tab" gives the menu its own colours (--sidebar-*) and makes the
     *  open entry a tab that runs into the page. A page that fills the window
     *  with the card colour marks itself `data-page-ground="card"`. */
    sidebarLook?: SidebarLook;
  }>(),
  {
    brandingText: "App",
    homePath: "/home",
    homeWorksOffline: false,
    signinPath: "/signin",
    profilePath: "/user/me/profile",
    securityPath: "/user/me/security",
    organizationsPath: "/user/me/organizations",
    version: "",
    topSectionFactory: undefined,
    trailingSectionsFactory: undefined,
    subGroupsFactory: undefined,
    userMenuItemsFactory: undefined,
    extraUserMenuItemsFactory: undefined,
    menuLinksTransform: undefined,
    support: undefined,
    supportTopics: () => ["technical", "sales", "other"] as SupportTopic[],
    docsUrl: "",
    mobileTabs: undefined,
    autoCloseNav: false,
    sidebarLook: "plain",
  }
);

const { t } = useI18n();
const showOfflineBanner = useShellOfflineBanner();
const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const appStore = useAppStore();
const { isTenantSubdomain } = useUrl();
const { getUserPictureURL } = useLoggedUser();
const { signMeOut } = useKratosAuth();

useSavedPreferences(() => userStore.user?.id);

const userPictureURL = ref(getUserPictureURL());
const sidebarResizing = ref(false);

// ── Default user-menu items ─────────────────────────────────────────────────
const defaultUserMenuItems = (): UserMenuItem[] => [
  {
    icon: User,
    label: t("layout.navigation.account.title"),
    action: () => router.push(props.profilePath),
  },
  {
    icon: Building2,
    label: t("layout.navigation.organizations.title"),
    action: () => router.push(props.organizationsPath),
  },
  {
    icon: Shield,
    label: t("layout.navigation.security.title"),
    action: () => router.push(props.securityPath),
  },
];

const moduleUserMenu = useShellUserMenu();
const userMenu = useAppUserMenu(() => [
  ...(props.userMenuItemsFactory ?? defaultUserMenuItems)(),
  ...moduleUserMenu.value.map((l) => ({
    icon: resolveIconName(l.icon),
    label: l.title,
    action: () => router.push(l.link),
  })),
  ...(props.extraUserMenuItemsFactory?.() ?? []),
]);

// ── Default sidebar nav config ──────────────────────────────────────────────
const defaultTopSection = (): SidebarTopSection | undefined => {
  if (isTenantSubdomain() || !userStore.isSuperAdmin) return undefined;
  return {
    title: t("layout.navigation.superAdmin.title"),
    icon: "settings",
    items: [
      {
        title: t("layout.navigation.superAdmin.tenants.title"),
        caption: t("layout.navigation.superAdmin.tenants.caption"),
        icon: "other_houses",
        link: "/super-admin/tenants",
      },
      {
        title: t("layout.navigation.superAdmin.globalConfig.title"),
        caption: t("layout.navigation.superAdmin.globalConfig.caption"),
        icon: "settings",
        link: "/global-configs",
      },
    ],
  };
};

const defaultTrailingSections = (): SidebarMenuSection[] => {
  if (!userStore.hasPrivilege(Role.CUSTOMER_ADMIN)) return [];
  const baseItems = [
    {
      title: t("layout.navigation.admin.users.title"),
      caption: t("layout.navigation.admin.users.caption"),
      icon: "group",
      link: "/users",
    },
    {
      title: t("layout.navigation.admin.customize.title"),
      caption: t("layout.navigation.admin.customize.caption"),
      icon: "house",
      link: "/admin/tenant-profile",
    },
    ...(router.hasRoute("organization-email")
      ? [
          {
            title: t("layout.navigation.admin.organizationEmail.title"),
            caption: t("layout.navigation.admin.organizationEmail.caption"),
            icon: "mail",
            link: "/admin/organization-email",
          },
        ]
      : []),
    ...(router.hasRoute("sso-settings")
      ? [
          {
            title: t("layout.navigation.admin.sso.title"),
            caption: t("layout.navigation.admin.sso.caption"),
            icon: "key",
            link: "/admin/sso",
          },
        ]
      : []),
    {
      title: t("layout.navigation.admin.dataProtection.title"),
      caption: t("layout.navigation.admin.dataProtection.caption"),
      icon: "admin_panel_settings",
      link: "/admin/data-protection",
    },
    {
      title: t("layout.navigation.admin.tenantConfig.title"),
      caption: t("layout.navigation.admin.tenantConfig.caption"),
      icon: "data_array",
      link: "/tenant-configs",
    },
  ];
  const adminOnlyItems = userStore.hasPrivilege(Role.ADMIN)
    ? [
        {
          title: t("layout.navigation.admin.clientApps.title"),
          caption: t("layout.navigation.admin.clientApps.caption"),
          icon: "key",
          link: "/token/client-applications",
        },
        // The audit log (office#201) where the app routes it: its backend
        // must record and serve core-lib's activity log.
        ...(router.hasRoute("audit-log")
          ? [
              {
                title: t("layout.navigation.admin.auditLog.title"),
                caption: t("layout.navigation.admin.auditLog.caption"),
                icon: "history",
                link: "/admin/audit",
              },
            ]
          : []),
        {
          title: t("layout.navigation.admin.emailActivity.title"),
          caption: t("layout.navigation.admin.emailActivity.caption"),
          icon: "mail",
          link: "/admin/email-activity",
        },
        ...(userStore.hasPrivilege(Role.SUPER_ADMIN) &&
        router.hasRoute("super-admin-mail-sender")
          ? [
              {
                title: t("layout.navigation.admin.mailSender.title"),
                caption: t("layout.navigation.admin.mailSender.caption"),
                icon: "mail",
                link: "/super-admin/mail-sender",
              },
            ]
          : []),
      ]
    : [];
  return [
    {
      title: t("layout.navigation.admin.title"),
      caption: t("layout.navigation.admin.caption"),
      icon: "settings",
      items: [...baseItems, ...adminOnlyItems],
    },
  ];
};

const defaultSubGroups = (): SidebarSubGroup[] => [
  {
    linkType: "ADMIN",
    iconComponent: Settings,
    label: t("layout.menu.platform"),
    requiredPrivilege: Role.ADMIN,
  },
  {
    linkType: "MANAGEMENT",
    iconComponent: ShieldCheck,
    label: t("layout.menu.management"),
    requiredPrivilege: Role.CUSTOMER_ADMIN,
  },
  {
    linkType: "REF_DATA",
    iconComponent: Database,
    label: t("layout.menu.referenceData"),
  },
];

const nav = useAppNav({
  topSection: () => (props.topSectionFactory ?? defaultTopSection)(),
  trailingSections: () =>
    (props.trailingSectionsFactory ?? defaultTrailingSections)(),
  subGroups: () => (props.subGroupsFactory ?? defaultSubGroups)(),
  canAccess: (privilege) => userStore.hasPrivilege(privilege as Role),
  menuLinksTransform: props.menuLinksTransform,
});

// ── Mobile/viewport ─────────────────────────────────────────────────────────
const mobileSidebarOpen = ref(false);
const mainEl = ref<HTMLElement | null>(null);

// The clicked link ends up inside a zero-width sidebar, so focus moves to the
// page rather than staying on something the user can no longer see.
// An entry with a panel stays open on desktop: the panel is what it reveals.
function onNavigate(item?: { panel?: string; action?: () => void }) {
  mobileSidebarOpen.value = false;
  if (item?.action) {
    void nextTick(item.action);
    return;
  }
  if (!props.autoCloseNav || isMobile.value || !appStore.sidebarExpand) return;
  if (item?.panel) return;
  appStore.toggleSidebar({ remember: false });
  mainEl.value?.focus({ preventScroll: true });
}

// Help & contact dialog, opened from the sidebar's utility entry or from the
// Report action on an error toast. On mobile the sidebar is a Sheet, so close
// it first or the dialog opens behind it.
const supportOpen = ref(false);
const supportErrorContext = ref<SupportErrorContext | null>(null);
// An immersive surface — a lesson, a deck being presented, a study session —
// opts out with `meta.hideMobileTabs`. A reading view that keeps a tab bar
// pinned over its own controls is worse than one without navigation for the
// minute the reader is in it, and the header still gets them out.
const showMobileTabs = computed(
  () =>
    !!props.mobileTabs?.length &&
    userStore.isLogged &&
    userStore.hasRole &&
    !route.meta?.hideMobileTabs
);

const supportConfig = computed(() =>
  resolveSupportConfig(props.support ?? false)
);

function openSupport() {
  mobileSidebarOpen.value = false;
  supportErrorContext.value = null;
  supportOpen.value = true;
}

// Let `useErrors` reach this dialog. Registered only when the app actually has
// a desk, so no Report action is offered that could not be delivered.
onMounted(() => {
  if (!supportConfig.value) return;
  setErrorReportHandler((ctx) => {
    mobileSidebarOpen.value = false;
    supportErrorContext.value = ctx;
    supportOpen.value = true;
  });
});
onUnmounted(() => setErrorReportHandler(null));

// The originating toast deliberately outlives the click: it is still on screen
// when the dialog captures the page, so support receives a screenshot showing
// the error the user actually saw. Retire it once the dialog is done with it.
const { dismiss: dismissToast } = useToast();
watch(supportOpen, (open) => {
  if (open) return;
  const id = supportErrorContext.value?.toastId;
  if (id) dismissToast(id);
});
const isMobile = ref(false);
const checkMobile = () => {
  isMobile.value = window.innerWidth < 1024;
  if (isMobile.value) appStore.sidebarExpand = false;
};

useRoleRefresh();

// ── Hide-on-scroll top bar (mobile only) ────────────────────────────────────
// Reclaim vertical space on phones: hide the bar on scroll down, reveal on
// scroll up. Desktop keeps it pinned (there's room, and the sidebar toggle
// lives here); frozen while the mobile drawer is open so the header stays put.
const navAutoHideDisabled = computed(
  () => !isMobile.value || mobileSidebarOpen.value
);

// Only the page's own scroll moves the bar: the shell that holds `main`, or a
// pane inside it at least half the window tall. A small list, or a sheet over
// the page, leaves the page where it is, and hiding the bar would uncover an
// empty band.
const isPageScroller = (target: EventTarget | null) => {
  if (!(target instanceof Element)) return true;
  const main = mainEl.value;
  if (!main || target.contains(main)) return true;
  return main.contains(target) && target.clientHeight >= window.innerHeight / 2;
};
const { collapsed: navCollapsed, reveal: revealNav } = useHideOnScroll({
  disabled: navAutoHideDisabled,
  accepts: isPageScroller,
});
// A new page starts at its top, where the bar always shows; it may be too
// short to scroll the bar back.
watch(() => route.path, revealNav);
// Any navigation closes the phone menu, including a link an app placed in a
// sidebar panel, which does not report its clicks.
watch(
  () => route.path,
  () => (mobileSidebarOpen.value = false)
);

// A surface that carries its own phone header (the classroom's lesson bar)
// opts out of the app bar with `meta.hideMobileNavbar`. The bar stays mounted
// — it applies the startup locale — but is slid away and inert, and
// `--app-nav-shift` lets a viewport-filling pane reclaim its strip.
const navHiddenByRoute = computed(
  () => isMobile.value && !!route.meta?.hideMobileNavbar
);
const navHidden = computed(() => navCollapsed.value || navHiddenByRoute.value);

// Toggle the navigation sidebar with ⌘B (mac) / Ctrl+B (win/linux), like VS Code.
// Skipped only inside rich-text editors (contenteditable), where Ctrl/⌘+B is
// bold — everywhere else (incl. plain inputs, where it's a no-op) it toggles.
const onToggleKey = (e: KeyboardEvent) => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
  if (e.key !== "b" && e.key !== "B") return;
  const el = e.target as HTMLElement | null;
  if (el && (el.isContentEditable || el.closest('[contenteditable="true"]')))
    return;
  e.preventDefault();
  appStore.toggleSidebar();
};

onMounted(() => {
  checkMobile();
  window.addEventListener("resize", checkMobile);
  window.addEventListener("keydown", onToggleKey);
  appStore.initTheme();
});

onUnmounted(() => {
  window.removeEventListener("resize", checkMobile);
  window.removeEventListener("keydown", onToggleKey);
});
</script>
