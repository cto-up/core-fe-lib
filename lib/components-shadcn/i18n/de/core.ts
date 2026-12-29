export default {
  info: {
    noData: "Keine Daten gefunden...",
    notSpecified: "Nicht angegeben",
  },
  notifications: {
    failed: "Aktion fehlgeschlagen",
    success: "Aktion war erfolgreich",
  },
  tenantProfile: {
    title: "Profileinstellungen",
    displayName: "Anzeigename",
    companyName: "Firmenname",
    values: "Unternehmenswerte",
    tabs: {
      display: "Anzeige",
      company: "Unternehmen",
      pictures: "Bilder",
    },
    colors: {
      primary: "Primärfarbe",
      secondary: "Sekundärfarbe",
      tertiary: "Tertiärfarbe",
      background: "Hintergrundfarbe",
      accent: "Akzentfarbe",
      info: "Infofarbe",
      positive: "Erfolgsfarbe",
      warning: "Warnfarbe",
      text: "Textfarbe",
    },
    themes: {
      light: "Helles Design",
      dark: "Dunkles Design",
    },
    validation: {
      required: "Dieses Feld ist erforderlich",
      maxLength: "Die maximale Länge beträgt {n} Zeichen",
      invalidFormat: "Ungültiges Format",
    },
    placeholders: {
      displayName: "Anzeigename eingeben",
      companyName: "Firmenname eingeben",
      values: "Unternehmenswerte eingeben",
    },
  },
  apiToken: {
    name: "API-Token",
    create: "API-Token erstellen",
    revoke: "Token widerrufen",
    home: {
      title: "API-Token",
      createLabel: "Token erstellen",
    },
    detail: {
      title: "API-Token-Details",
    },
    fields: {
      name: "Name",
      description: "Beschreibung",
      tokenPrefix: "Token-Präfix",
      expiresAt: "Ablaufdatum",
      scopes: "Berechtigungen",
      revokeReason: "Widerrufsgrund",
      status: "Status",
      lastUsed: "Zuletzt verwendet",
      lastUsedIp: "Zuletzt verwendete IP",
      token: "API-Token",
    },
    copyWarning:
      "Wichtig: Kopieren Sie diesen Token jetzt. Sie können ihn später nicht mehr einsehen!",
    usage: "So verwenden Sie diesen Token:",
    actions: {
      includeRevoked: "Widerrufene Token einschließen",
      includeExpired: "Abgelaufene Token einschließen",
      copyToken: "Token kopieren",
      revoke: {
        label: "Widerrufen",
        confirm: "Möchten Sie den Token %{name} wirklich widerrufen?",
      },
      delete: {
        label: "Löschen",
        confirm: "Möchten Sie den Token %{name} wirklich löschen?",
      },
    },
  },
  clientApplication: {
    name: "Client-Anwendung",
    home: {
      title: "Client-Anwendungen",
      createLabel: "Anwendung erstellen",
    },
    detail: {
      title: "Details der Client-Anwendung",
    },
    fields: {
      name: "Name",
      description: "Beschreibung",
      active: "Aktiv",
      lastUsed: "Zuletzt verwendet",
      tokens: "API-Token",
      createdAt: "Erstellt am",
      updatedAt: "Aktualisiert am",
    },
    actions: {
      deactivate: {
        label: "Deaktivieren",
        confirm: "Möchten Sie die Anwendung %{name} wirklich deaktivieren?",
      },
      delete: {
        label: "Löschen",
        confirm: "Möchten Sie die Anwendung %{name} wirklich löschen?",
      },
      manageTokens: "Token verwalten",
    },
  },
  globalConfig: {
    name: "GlobalConfig",
    home: {
      title: "GlobalConfigs",
      createLabel: "Globale Konfiguration erstellen",
    },
    detail: {
      title: "Globale Konfiguration",
    },
    fields: {
      name: "Name",
      value: "Wert",
    },
    actions: {
      delete: {
        label: "Löschen",
        confirm:
          "Möchten Sie die globale Konfiguration %{name} wirklich löschen?",
      },
    },
  },
  tenantConfig: {
    secondFactor: {
      members:
        "Alle Mitglieder haben einen zweiten Faktor. | {n} Mitglied hat keinen zweiten Faktor. | {n} Mitglieder haben keinen zweiten Faktor.",
      administrators:
        "Alle Administratoren haben einen zweiten Faktor. | {n} Administrator hat keinen zweiten Faktor. | {n} Administratoren haben keinen zweiten Faktor.",
      effect: "Ist dies aktiv, fügt jeder ohne einen solchen erst einen hinzu.",
    },
    name: "TenantConfig",
    adminMax: "Höchstens {max}. Nur ein Super-Admin kann mehr festlegen.",
    reasoning: "Denkaufwand",
    reasoningDefault: "Modellstandard",
    settings: "Parameter (JSON)",
    settingsHint:
      "Optional. Die Parameternamen des Anbieters. Leer: Standardwerte des Modells.",
    settingsInvalid: "Kein gültiges JSON-Objekt: Speichern nicht möglich.",
    settingsTooLong:
      "{size} Zeichen; die Grenze ist {limit}. Entfernen Sie einige Parameter.",
    home: {
      title: "TenantConfigs",
      createLabel: "TenantConfig erstellen",
    },
    detail: {
      title: "TenantConfig",
    },
    fields: {
      name: "Name",
      value: "Wert",
    },
    actions: {
      delete: {
        label: "Löschen",
        confirm:
          "Möchten Sie die Organisationskonfiguration %{name} wirklich löschen?",
      },
    },
  },
  tenant: {
    name: "Organisation",
    home: {
      title: "Organisationen",
      createLabel: "Organisation erstellen",
    },
    detail: {
      title: "Organisation",
    },
    fields: {
      tenantId: "Organisations-ID",
      name: "Name",
      subdomain: "Subdomain",
      enableEmailLinkSignIn: "Anmeldung per E-Mail-Link aktivieren",
      allowPasswordSignUp: "Registrierung mit Passwort erlauben",
      allowSignUp: "Registrierung erlauben",
    },
    actions: {
      delete: {
        label: "Löschen",
        confirm: "Möchten Sie die Organisation %{name} wirklich löschen?",
      },
    },
    features: {
      title: "Funktionen",
    },
    plan: {
      title: "Tarif",
    },
  },
  role: {
    admin: "Admin",
    superAdmin: "Super-Admin",
    customer_admin: "Kundenadministrator",
    user: "Benutzer",
  },
  client: {
    name: "Name",
    home: {
      title: "Clients",
      createLabel: "Client erstellen",
    },
    detail: {
      title: "Client",
    },
    fields: {
      name: "Name",
    },
    actions: {
      delete: {
        label: "Löschen",
        confirm: "Möchten Sie den Client %{name} wirklich löschen?",
      },
    },
  },
  user: {
    agent: {
      badge: "KI-Agent",
      hint: "Ein von einem Administrator hinzugefügter KI-Agent. Er kann sich nicht anmelden.",
      confirmDelete:
        "KI-Agent „{name}“ löschen? Seine Schlüssel funktionieren sofort nicht mehr.",
    },
    home: {
      title: "Benutzer",
      createLabel: "Hinzufügen",
    },
    detail: {
      title: "Benutzer",
      addUser: "Benutzer hinzufügen",
    },
    fields: {
      name: "Name",
      noName: "Kein Name angegeben",
      email: "E-Mail",
      password: "Passwort",
      roles: "Rollen",
      commercialLevel: "Vertriebsstufe",
      tenantRoles: "Organisationsrollen",
      globalRoles: "Globale Rollen",
    },
    status: {
      emailVerified: "E-Mail verifiziert",
      enabled: "Aktiviert",
      updated: "Aktualisiert",
    },
    validation: {
      invalidEmail: "Keine gültige E-Mail-Adresse",
      rolesRequired:
        "Benutzer können mehrere Rollen haben. Es muss mindestens eine Rolle ausgewählt werden.",
      nameRequired: "Feld erforderlich & max. Länge 100",
    },
    actions: {
      delete: {
        confirm: "Möchten Sie den Benutzer {name} wirklich löschen?",
      },
      removeFromTenant: "Aus Organisation entfernen",
      removeFromTenantConfirm:
        "{name} aus dieser Organisation entfernen? Der Zugriff hier endet, das Konto bleibt in anderen Organisationen aktiv.",
      checkEmail: "Prüfen",
      checking: "Wird geprüft...",
    },
    messages: {
      emailPlaceholder:
        "E-Mail eingeben, um zu prüfen, ob der Benutzer existiert",
      userFound: "Benutzer gefunden: {name}",
      formPartMissing:
        "Ein Teil dieses Formulars konnte nicht geladen werden. Sie können die Person trotzdem speichern.",
      userFoundDescription:
        "Dieser Benutzer existiert und ist Mitglied von {count} Organisation(en). Wählen Sie unten Rollen aus, um ihn dieser Organisation hinzuzufügen.",
      alreadyMember: "Bereits Mitglied",
      alreadyMemberDescription:
        "Dieser Benutzer ist bereits Mitglied dieser Organisation.",
      editUser: "Benutzer bearbeiten",
      userNotFound: "Benutzer nicht gefunden",
      userNotFoundDescription:
        "Diese E-Mail-Adresse ist nicht registriert. Füllen Sie die Angaben unten aus, um einen neuen Benutzer zu erstellen.",
    },
    roleDescriptions: {
      admin: "Voller Organisationszugriff",
      customerAdmin: "Administrativer Zugriff",
      user: "Standardbenutzerzugriff",
      superAdmin: "Voller Systemzugriff",
    },
  },
  userProfile: {
    title: "Benutzerprofil",
    fields: {
      name: "Name",
      title: "Titel",
      about: "Über",
      interests: "Interessen",
      skills: "Fähigkeiten",
      socialNetworks: "Soziale Netzwerke",
      timeZone: "Zeitzone",
    },
    timeZone: {
      automatic: "Automatisch",
      change: "Ändern",
      search: "Zeitzonen suchen…",
      empty: "Keine Zeitzone gefunden.",
      saved: "Zeitzone gespeichert",
    },
  },
  actions: {
    confirm: "Bestätigen",
    cancel: "Abbrechen",
    verify: "Verifizieren",
    verifying: "Wird verifiziert...",
    invite: "Einladen",
  },
};
