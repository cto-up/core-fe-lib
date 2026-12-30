export default {
  menu: {
    close: "Schließen",
    install: "App installieren",
    referenceData: "Referenzdaten",
    // The Settings sub-group of platform-level pages (seed data, tool
    // catalog). Not "Administration": that is the section at the bottom.
    platform: "Plattform",
    administration: "Administration",
    management: "Verwaltung",
  },
  sidebar: {
    toggle: "Seitenleiste umschalten",
    closeMobile: "Menü schließen",
  },
  header: {
    language: "Sprache",
    menu: "Menü",
    home: "Startseite",
    login: "Anmelden",
    theme: "Design",
    themeOptions: {
      light: "Hell",
      dark: "Dunkel",
      system: "System",
    },
  },
  userPanel: {
    roles: "Rolle(n)",
    signout: "Abmelden",
    profile: "Profil",
  },
  navigation: {
    // Shared section: several modules contribute items to it via
    // `sectionId: "settings"`, so the label is owned here rather than by
    // whichever module happens to be registered first.
    settings: {
      title: "Einstellungen",
      caption: "Zugangsdaten, Audit-Protokoll und Referenzdaten",
    },
    moduleAdministration: {
      title: "Modulverwaltung",
      caption: "Modulverwaltung",
    },
    admin: {
      title: "Administration",
      caption: "Organisations- & Benutzerverwaltung",
      users: {
        title: "Benutzer",
        caption: "Benutzer verwalten",
      },
      customize: {
        title: "Passen Sie Ihren Bereich an",
        caption: "Design usw.",
      },
      tenantConfig: {
        title: "Organisationskonfiguration",
        caption: "Schlüssel-Wert-Paare Ihrer Organisation",
      },
      clientApps: {
        title: "Client-Anwendungen",
        caption: "Anwendungs-Token verwalten",
      },
      auditLog: {
        title: "Audit-Protokoll",
        caption: "Wer hat was getan, und wie",
      },
      organizationEmail: {
        title: "E-Mail der Organisation",
        caption: "Die Adresse, von der Ihre E-Mails gesendet werden",
      },
      sso: {
        title: "Unternehmensanmeldung",
        caption: "Die Firmenkonten Ihrer Leute",
      },
      mailSender: {
        title: "E-Mail-Absender",
        caption: "Unzustellbare und als Spam gemeldete E-Mails",
      },
      emailActivity: {
        title: "E-Mail-Aktivität",
        caption: "Wer angeschrieben wurde, ob es versendet wurde",
      },
    },
    superAdmin: {
      title: "Globale Administration",
      caption: "Organisationen & Konfiguration",
      globalConfig: {
        title: "Globale Konfiguration",
        caption: "Globale Einstellungen verwalten",
      },
      tenants: {
        title: "Organisationen",
        caption: "Organisationen verwalten",
      },
    },
    account: {
      title: "Ich",
      caption: "Profil",
    },
    organizations: {
      title: "Organisationen",
      caption: "Organisationen, denen Sie angehören",
    },
    security: {
      title: "Sicherheit",
      caption: "Multi-Faktor-Authentifizierung",
    },
    seed: {
      title: "Daten initialisieren",
      caption: "Referenz- und Beispieldaten initialisieren",
      reference: {
        title: "Referenzdaten",
        caption:
          "Branchen, Fähigkeiten und andere Referenzdaten initialisieren",
        action: "Referenzdaten befüllen",
        success: "Referenzdaten erfolgreich initialisiert",
        error: "Referenzdaten konnten nicht initialisiert werden",
      },
      sample: {
        title: "Beispieldaten",
        caption: "Beispielunternehmen und zugehörige Daten initialisieren",
        action: "Beispieldaten befüllen",
        success: "Beispieldaten erfolgreich initialisiert",
        error: "Beispieldaten konnten nicht initialisiert werden",
      },
    },
  },
  backoffice: "Globale Administration",
  version: "Version",
  opensInNewTab: "(öffnet sich in einem neuen Tab)",
};
