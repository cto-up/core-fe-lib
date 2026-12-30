export default {
  offline: "Vous êtes hors ligne. Affichage de ce qui était déjà chargé.",
  accessChanged: {
    title: "Vos accès ont changé",
    description: "La page où vous étiez ne vous est plus accessible.",
  },
  menu: {
    close: "Fermer",
    install: "Installer l'application",
    referenceData: "Données de référence",
    // The Settings sub-group of platform-level pages (seed data, tool
    // catalog). Not "Administration": that is the section at the bottom.
    platform: "Plateforme",
    administration: "Administration",
    management: "Pilotage",
  },
  sidebar: {
    toggle: "Replier/déployer la barre latérale",
    resize:
      "Redimensionner la barre latérale : glisser, ou flèches du clavier. Double-clic pour revenir à la largeur par défaut.",
    closeMobile: "Fermer le menu",
  },
  header: {
    language: "Langue",
    menu: "Menu",
    home: "Accueil",
    login: "Connexion",
    theme: "Thème",
    themeOptions: {
      light: "Clair",
      dark: "Sombre",
      system: "Système",
    },
  },
  userPanel: {
    roles: "Rôle(s)",
    signout: "Déconnexion",
    profile: "Profil",
  },
  navigation: {
    // Shared section: several modules contribute items to it via
    // `sectionId: "settings"`, so the label is owned here rather than by
    // whichever module happens to be registered first.
    settings: {
      title: "Paramètres",
      caption: "Identifiants, journal d'audit et données de référence",
    },
    moduleAdministration: {
      title: "Administration des Modules",
      caption: "Administration des Modules",
    },
    admin: {
      title: "Administration",
      caption: "Gestion des organisations et des utilisateurs",
      users: {
        title: "Utilisateurs",
        caption: "Gérer les utilisateurs",
      },
      customize: {
        title: "Personnaliser votre espace",
        caption: "Thème etc.",
      },
      dataProtection: {
        title: "Protection des données",
        caption: "Conservation, droits et pages légales",
      },
      tenantConfig: {
        title: "Configuration de l'organisation",
        caption: "Les clefs valeurs de votre organisation",
      },
      clientApps: {
        title: "Applications Client",
        caption: "Gérer les tokens d'application",
      },
      auditLog: {
        title: "Journal d'audit",
        caption: "Qui a fait quoi, et comment",
      },
      organizationEmail: {
        title: "E-mail de l’organisation",
        caption: "L’adresse d’où partent vos e-mails",
      },
      sso: {
        title: "Connexion d’entreprise",
        caption: "Les comptes d’entreprise de vos équipes",
      },
      mailSender: {
        title: "Expéditeur des e-mails",
        caption: "Adresses refusées et signalements",
      },
      emailActivity: {
        title: "Activité e-mail",
        caption: "À qui, et si l’envoi est parti",
      },
    },
    superAdmin: {
      title: "Administration Globale",
      caption: "Organisations & Configuration",
      globalConfig: {
        title: "Configuration Globale",
        caption: "Gérer les paramètres globaux",
      },
      tenants: {
        title: "Organisations",
        caption: "Gérer les organisations",
      },
    },
    account: {
      title: "Moi",
      caption: "Profil",
    },
    organizations: {
      title: "Organisations",
      caption: "Les organisations dont vous faites partie",
    },
    security: {
      title: "Sécurité",
      caption: "Authentification multi-facteurs",
    },
    seed: {
      title: "Initialiser les données",
      caption: "Initialiser les données de référence et les exemples",
      reference: {
        title: "Données de référence",
        caption:
          "Initialiser les secteurs d'activité, les compétences et autres données de référence",
        action: "Initialiser les données de référence",
        success: "Données de référence initialisées avec succès",
        error: "Échec de l'initialisation des données de référence",
      },
      sample: {
        title: "Données d'exemple",
        caption:
          "Initialiser les entreprises d'exemple et les données associées",
        action: "Initialiser les données d'exemple",
        success: "Données d'exemple initialisées avec succès",
        error: "Échec de l'initialisation des données d'exemple",
      },
    },
  },
  backoffice: "Administration Globale",
  version: "Version",
  opensInNewTab: "(s'ouvre dans un nouvel onglet)",
};
