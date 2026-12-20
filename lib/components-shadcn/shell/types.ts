import type { App, Component } from "vue";
import type { RouteRecordRaw } from "vue-router";
import type { Pinia } from "pinia";
import type { MenuLink } from "../types/menu-link";
import type { Role } from "../../openapi/core/models/Role";

export interface AppLayouts {
  MainLayout: Component;
  [key: string]: Component;
}

export interface AppContext {
  t: (key: string, ...args: unknown[]) => string;
  userStore: {
    // Optional: these are Pinia getters reading a nullable user, so the store
    // exposes them as `boolean | undefined`. Requiring `boolean` here made the
    // real store unassignable to its own context type.
    isAdmin?: boolean;
    isCustomerAdmin?: boolean;
    isSuperAdmin?: boolean;
    // `Role`, not `unknown`: under strictFunctionTypes the store's own
    // `(role: Role) => boolean` is not assignable to an `unknown` parameter,
    // and every caller passes a Role anyway.
    hasPrivilege: (role: Role) => boolean;
  };
  tenantStore: {
    tenant: { features?: Record<string, boolean> } | null;
  };
  isTenantSubdomain: () => boolean;
}

/** An entry a module adds to the user menu. */
export interface UserMenuLink {
  title: string;
  /** A name `resolveIcon` knows. */
  icon: string;
  link: string;
}

/** What the person form gives each module's `userFormExtension`. */
export interface UserFormExtensionProps {
  /** The form adds a person, with or without an account elsewhere. */
  isNew: boolean;
  /** The person's name as typed so far, or their email. */
  name: string;
}

/**
 * What an extension gives the injected `registerSaveCallback`. "validate" runs
 * before anything is saved: call the injected `setComponentReadiness(false)`
 * to refuse. "save" runs only once the person is saved, with their id; the
 * form waits for it before it leaves, and the extension shows its own errors.
 */
export type SaveCallback = (
  phase: "validate" | "save",
  userId?: string
) => void | Promise<void>;

export interface HubModule {
  /** Unique identifier, used as i18n namespace key */
  id: string;
  name: string;

  // Feature gating
  /**
   * Key in tenant.features that must be truthy to enable this module. A list
   * means any one of them: a module several engines share (the guard library,
   * read by agents and workflows) shows when either is on.
   */
  requiredFeature?: string | readonly string[];
  /** Minimum privilege level to see this module (hierarchical) */
  requiredPrivilege?: Role;
  /** Shorthand for `requiredPrivilege: Role.ADMIN` */
  adminOnly?: boolean;
  /** Shorthand for `requiredPrivilege: Role.SUPER_ADMIN` */
  superAdminOnly?: boolean;

  // Navigation — module owns its own sidebar links
  navLinks: (ctx: AppContext) => MenuLink[];
  /** What is the person's own rather than the organization's goes in the
   *  user menu, after Security; gated like `navLinks`. */
  userMenuLinks?: (ctx: AppContext) => UserMenuLink[];

  /** A part a module adds to the form that adds or edits a person, gated like
   *  `navLinks`: see `UserFormExtensionProps` and `SaveCallback`. */
  userFormExtension?: () => Promise<{ default: Component }>;

  // Routing — module owns its own routes
  routes: (layouts: AppLayouts) => RouteRecordRaw;

  // Post-login redirect
  /** Path to land on after login, e.g. '/care' */
  landingPath?: string;
  /** Lower value = higher priority when choosing the first enabled feature */
  landingPriority?: number;

  // i18n — module owns its own translation keys per locale
  messages?: Record<string, Record<string, unknown>>;

  // Lifecycle (optional)
  onInstall?: (app: App, pinia: Pinia) => void;
}
