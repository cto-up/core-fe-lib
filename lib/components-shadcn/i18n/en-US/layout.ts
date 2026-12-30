export default {
  offline: "You're offline. Showing what was already loaded.",
  accessChanged: {
    title: "Your access changed",
    description: "The page you were on is no longer available to you.",
  },
  menu: {
    close: "Close",
    install: "Install App",
    referenceData: "Reference Data",
    // The Settings sub-group of platform-level pages (seed data, tool
    // catalog). Not "Administration": that is the section at the bottom.
    platform: "Platform",
    administration: "Administration",
    management: "Management",
  },
  sidebar: {
    toggle: "Toggle sidebar",
    resize:
      "Resize the sidebar: drag, or use the arrow keys. Double-click resets it.",
    closeMobile: "Close menu",
  },
  header: {
    language: "Language",
    menu: "Menu",
    home: "Home",
    login: "Login",
    theme: "Theme",
    themeOptions: {
      light: "Light",
      dark: "Dark",
      system: "System",
    },
  },
  userPanel: {
    roles: "Role(s)",
    signout: "Sign out",
    profile: "Profile",
  },
  navigation: {
    // Shared section: several modules contribute items to it via
    // `sectionId: "settings"`, so the label is owned here rather than by
    // whichever module happens to be registered first.
    settings: {
      title: "Settings",
      caption: "Credentials, audit trail and reference data",
    },
    moduleAdministration: {
      title: "Module Administration",
      caption: "Module Administration",
    },
    admin: {
      title: "Administration",
      caption: "Organization & User Management",
      users: {
        title: "Users",
        caption: "Manage users",
      },
      customize: {
        title: "Customize your space",
        caption: "Theme etc.",
      },
      dataProtection: {
        title: "Data protection",
        caption: "Retention, rights and legal pages",
      },
      tenantConfig: {
        title: "Organization Configuration",
        caption: "Key-value pairs of your organization",
      },
      clientApps: {
        title: "Client Applications",
        caption: "Manage application tokens",
      },
      auditLog: {
        title: "Audit log",
        caption: "Who did what, and how",
      },
      organizationEmail: {
        title: "Organization email",
        caption: "The address your email leaves from",
      },
      sso: {
        title: "Single sign-on",
        caption: "Your people's company accounts",
      },
      mailSender: {
        title: "Email sender",
        caption: "Bounces and spam reports",
      },
      emailActivity: {
        title: "Email activity",
        caption: "Who was mailed, whether it left",
      },
    },
    superAdmin: {
      title: "Global Administration",
      caption: "Organizations & Configuration",
      globalConfig: {
        title: "Global Configuration",
        caption: "Manage global settings",
      },
      tenants: {
        title: "Organizations",
        caption: "Manage organizations",
      },
    },
    account: {
      title: "Me",
      caption: "Profile",
    },
    organizations: {
      title: "Organizations",
      caption: "Organizations you belong to",
    },
    security: {
      title: "Security",
      caption: "Multi-factor authentication",
    },
    seed: {
      title: "Initialize Data",
      caption: "Initialize reference and sample data",
      reference: {
        title: "Reference Data",
        caption:
          "Initialize business sectors, skills, and other reference data",
        action: "Seed Reference Data",
        success: "Reference data initialized successfully",
        error: "Failed to initialize reference data",
      },
      sample: {
        title: "Sample Data",
        caption: "Initialize sample companies and related data",
        action: "Seed Sample Data",
        success: "Sample data initialized successfully",
        error: "Failed to initialize sample data",
      },
    },
  },
  backoffice: "Global Administration",
  version: "Version",
  opensInNewTab: "(opens in a new tab)",
};
