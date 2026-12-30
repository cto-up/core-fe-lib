export default {
  menu: {
    close: "Chiudi",
    install: "Installa l'applicazione",
    referenceData: "Dati di riferimento",
    // The Settings sub-group of platform-level pages (seed data, tool
    // catalog). Not "Administration": that is the section at the bottom.
    platform: "Piattaforma",
    administration: "Amministrazione",
    management: "Gestione",
  },
  sidebar: {
    toggle: "Comprimi/espandi la barra laterale",
    closeMobile: "Chiudi il menu",
  },
  header: {
    language: "Lingua",
    menu: "Menu",
    home: "Home",
    login: "Accesso",
    theme: "Tema",
    themeOptions: {
      light: "Chiaro",
      dark: "Scuro",
      system: "Sistema",
    },
  },
  userPanel: {
    roles: "Ruolo/i",
    signout: "Disconnetti",
    profile: "Profilo",
  },
  navigation: {
    // Shared section: several modules contribute items to it via
    // `sectionId: "settings"`, so the label is owned here rather than by
    // whichever module happens to be registered first.
    settings: {
      title: "Impostazioni",
      caption: "Credenziali, registro di audit e dati di riferimento",
    },
    moduleAdministration: {
      title: "Amministrazione dei moduli",
      caption: "Amministrazione dei moduli",
    },
    admin: {
      title: "Amministrazione",
      caption: "Gestione organizzazioni e utenti",
      users: {
        title: "Utenti",
        caption: "Gestisci gli utenti",
      },
      customize: {
        title: "Personalizza il tuo spazio",
        caption: "Tema, ecc.",
      },
      tenantConfig: {
        title: "Configurazione dell'organizzazione",
        caption: "Le chiavi valori della tua organizzazione",
      },
      clientApps: {
        title: "Applicazioni client",
        caption: "Gestisci i token dell'applicazione",
      },
      auditLog: {
        title: "Registro di audit",
        caption: "Chi ha fatto cosa, e come",
      },
      organizationEmail: {
        title: "Email dell’organizzazione",
        caption: "L’indirizzo da cui partono le email",
      },
      sso: {
        title: "Accesso aziendale",
        caption: "Gli account aziendali del suo team",
      },
      mailSender: {
        title: "Mittente email",
        caption: "Indirizzi respinti e segnalazioni di spam",
      },
      emailActivity: {
        title: "Attività email",
        caption: "A chi è stata scritta e se è partita",
      },
    },
    superAdmin: {
      title: "Amministrazione globale",
      caption: "Organizzazioni e configurazione",
      globalConfig: {
        title: "Configurazione globale",
        caption: "Gestisci i parametri globali",
      },
      tenants: {
        title: "Organizzazione",
        caption: "Gestisci le organizzazioni",
      },
    },
    account: {
      title: "Io",
      caption: "Profilo",
    },
    organizations: {
      title: "Organizzazioni",
      caption: "Organizzazioni di cui fai parte",
    },
    security: {
      title: "Sicurezza",
      caption: "Autenticazione a più fattori",
    },
    seed: {
      title: "Inizializza i dati",
      caption: "Inizializza i dati di riferimento e gli esempi",
      reference: {
        title: "Dati di riferimento",
        caption:
          "Inizializza i settori di attività, le competenze e altri dati di riferimento",
        action: "Inizializza i dati di riferimento",
        success: "Dati di riferimento inizializzati con successo",
        error: "Inizializzazione dei dati di riferimento non riuscita",
      },
      sample: {
        title: "Dati di esempio",
        caption: "Inizializza le aziende di esempio e i dati associati",
        action: "Inizializza i dati di esempio",
        success: "Dati di esempio inizializzati con successo",
        error: "Inizializzazione dei dati di esempio non riuscita",
      },
    },
  },
  backoffice: "Amministrazione globale",
  version: "Versione",
  opensInNewTab: "(si apre in una nuova scheda)",
};
