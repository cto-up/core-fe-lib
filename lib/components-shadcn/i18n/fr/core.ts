export default {
  info: {
    noData: "Aucune donnée trouvée...",
    notSpecified: "Non spécifié",
  },
  notifications: {
    failed: "L'action a échoué",
    success: "L'action a réussi",
  },
  tenantProfile: {
    title: "Paramètres du Profil",
    displayName: "Nom d'affichage",
    companyName: "Nom de l'entreprise",
    values: "Valeurs de l'entreprise",
    tabs: {
      display: "Affichage",
      company: "Entreprise",
      pictures: "Images",
    },
    colors: {
      primary: "Couleur Principale",
      secondary: "Couleur Secondaire",
      tertiary: "Couleur Tertiaire",
      background: "Couleur de Fond",
      accent: "Couleur d'Accent",
      info: "Couleur d'Information",
      positive: "Couleur de Succès",
      warning: "Couleur d'Avertissement",
      text: "Couleur du Texte",
    },
    themes: {
      light: "Thème Clair",
      dark: "Thème Sombre",
    },
    validation: {
      required: "Ce champ est obligatoire",
      maxLength: "La longueur maximale est de {n} caractères",
      invalidFormat: "Format invalide",
    },
    placeholders: {
      displayName: "Entrez le nom d'affichage",
      companyName: "Entrez le nom de l'entreprise",
      values: "Entrez les valeurs de l'entreprise",
    },
  },
  apiToken: {
    name: "Jeton API",
    create: "Créer un Jeton API",
    revoke: "Révoquer le Jeton",
    home: {
      title: "Jetons API",
      createLabel: "Créer un Jeton",
    },
    detail: {
      title: "Détails du Jeton API",
    },
    fields: {
      name: "Nom",
      description: "Description",
      tokenPrefix: "Préfixe du Jeton",
      expiresAt: "Date d'expiration",
      scopes: "Permissions",
      revokeReason: "Motif de révocation",
      status: "Statut",
      lastUsed: "Dernière utilisation",
      lastUsedIp: "Dernière IP utilisée",
      token: "Jeton API",
    },
    copyWarning:
      "Important : Copiez ce jeton maintenant. Vous ne pourrez plus le voir après!",
    usage: "Comment utiliser ce jeton :",
    actions: {
      includeRevoked: "Inclure les Jetons Révoqués",
      includeExpired: "Inclure les Jetons Expirés",
      copyToken: "Copier le jeton",
      revoke: {
        label: "Révoquer",
        confirm: "Êtes-vous sûr de vouloir révoquer le jeton %{name} ?",
      },
      delete: {
        label: "Supprimer",
        confirm: "Êtes-vous sûr de vouloir supprimer le jeton %{name} ?",
      },
    },
  },
  clientApplication: {
    name: "Application Cliente",
    home: {
      title: "Applications Clientes",
      createLabel: "Créer une Application",
    },
    detail: {
      title: "Détails de l'Application Cliente",
    },
    fields: {
      name: "Nom",
      description: "Description",
      active: "Active",
      lastUsed: "Dernière utilisation",
      tokens: "Jetons API",
      createdAt: "Créée le",
      updatedAt: "Mise à jour le",
    },
    actions: {
      deactivate: {
        label: "Désactiver",
        confirm: "Êtes-vous sûr de vouloir désactiver l'application %{name} ?",
      },
      delete: {
        label: "Supprimer",
        confirm: "Êtes-vous sûr de vouloir supprimer l'application %{name} ?",
      },
      manageTokens: "Gérer les Jetons",
    },
  },
  globalConfig: {
    name: "GlobalConfig",
    home: {
      title: "GlobalConfigs",
      createLabel: "Créer une Configuration Globale",
    },
    detail: {
      title: "Configuration Globale",
    },
    fields: {
      name: "Nom",
      value: "Valeur",
    },
    actions: {
      delete: {
        label: "Supprimer",
        confirm:
          "Êtes-vous sûr de vouloir supprimer Configuration Globale %{name}?",
      },
    },
  },
  tenantConfig: {
    name: "Configuration de l'organisation",
    home: {
      title: "Configurations de l'organisation",
      createLabel: "Créer une configuration de l'organisation",
    },
    detail: {
      title: "Configuration de l'organisation",
    },
    fields: {
      name: "Nom",
      value: "Valeur",
    },
    actions: {
      delete: {
        label: "Supprimer",
        confirm:
          "Etes-vous sûr de vouloir supprimer la configuration de l'organisation %{name}?",
      },
    },
  },
  tenant: {
    name: "Organisation",
    home: {
      title: "Organisations",
      createLabel: "Créer une organisation",
    },
    detail: {
      title: "Organisation",
    },
    fields: {
      tenantId: "Organisation Id",
      name: "Nom",
      subdomain: "Subdomain",
      enableEmailLinkSignIn: "Activer le lien de connexion par Email",
      allowPasswordSignUp: "Autoriser l'inscription par mot de passe",
      allowSignUp: "Autoriser l'inscription",
    },
    actions: {
      delete: {
        label: "Supprimer",
        confirm: "Etes-vous sûr de vouloir supprimer l'organisation %{name}?",
      },
    },
    features: {
      title: "Fonctionnalités",
    },
  },
  role: {
    admin: "Admin",
    superAdmin: "Super Admin",
    customer_admin: "Administrateur Client",
    user: "Utilisateur",
  },
  client: {
    name: "Nom",
    home: {
      title: "Clients",
      createLabel: "Créer un client",
    },
    detail: {
      title: "Client",
    },
    fields: {
      name: "Nom",
    },
    actions: {
      delete: {
        label: "Supprimer",
        confirm: "Êtes-vous sur de vouloir supprimer le client %{name}?",
      },
    },
  },
  user: {
    home: {
      title: "Utilisateurs",
      createLabel: "Ajouter",
    },
    detail: {
      title: "Utilisateur",
      addUser: "Ajouter un Utilisateur",
    },
    fields: {
      name: "Nom",
      noName: "Aucun nom renseigné",
      email: "Email",
      password: "Mot de passe",
      roles: "Rôles",
      commercialLevel: "Niveau Commercial",
      tenantRoles: "Rôles de l'organisation",
      globalRoles: "Rôles Globaux",
      status: "Statut",
      lastActive: "Dernière activité",
      lastSignIn: "Dernière connexion",
    },
    status: {
      emailVerified: "Email vérifié",
      enabled: "Activé",
      updated: "Mis à jour",
      active: "Actif",
      inactive: "Inactif",
      pending: "En attente",
      suspended: "Suspendu",
      removed: "Retiré",
      unverified: "Adresse email non vérifiée",
      emailUnverified:
        "Cette adresse n'a jamais été vérifiée. La vérification n'est pas requise pour se connecter, mais les emails envoyés à cette adresse n'arrivent peut-être à personne.",
      unknown: "Inconnu",
      unknownHint:
        "Le fournisseur d'authentification est injoignable : l'état de ce compte est inconnu.",
      missing: "Aucun compte de connexion",
      missingHint:
        "Aucune identité ne correspond à cet utilisateur chez le fournisseur d'authentification — un enregistrement laissé par un fournisseur précédent. Personne ne peut s'y connecter.",
      never: "Jamais",
      notRecorded: "—",
      notRecordedHint:
        "Aucune activité enregistrée. Le suivi ne commence qu'à partir de son ajout : un utilisateur existant n'apparaîtra qu'à sa prochaine visite.",
      lastActiveAt: "Dernière activité {at}, à quelques minutes près.",
      signedInAt:
        "Connexion le {at}. Les sessions durent 30 jours : c'est la dernière saisie d'identifiants, pas la dernière utilisation du compte.",
      noSessionOnRecord:
        "Aucune session enregistrée. Les sessions expirées sont purgées : une connexion plus ancienne peut ne plus être visible.",
    },
    validation: {
      invalidEmail: "Email non valide",
      rolesRequired:
        "Les utilisateurs peuvent avoir plusieurs rôles. Au moins un rôle doit être sélectionné.",
      nameRequired: "Champ requis et longueur maximale de 50",
    },
    actions: {
      delete: {
        confirm: "Êtes-vous sûr de vouloir supprimer l'utilisateur {name} ?",
      },
      removeFromTenant: "Retirer de l'organisation",
      removeFromTenantConfirm:
        "Retirer {name} de cette organisation ? Il perd l’accès ici, mais son compte reste actif dans les autres organisations.",
      checkEmail: "Vérifier",
      checking: "Vérification...",
    },
    dataRights: {
      menu: "Actions pour {name}",
      export: "Exporter ses données",
      remove: "Retirer de l'organisation",
      self: "Pour votre propre compte, passez par Mes organisations.",
      leave: {
        title: "Retirer {name} de l'organisation ?",
        subtitle:
          "{name} perd l'accès à cette organisation dès maintenant. Son compte et ses autres organisations ne changent pas.",
        dormancy:
          "Si {name} ne revient pas avant le {date}, ses données dans cette organisation seront supprimées.",
        confirm: "Retirer de l'organisation",
        done: "{name} a été retiré(e) de l'organisation.",
      },
      close: {
        action: "Fermer son compte",
        title: "Fermer le compte de {name} ?",
        body: "Le compte et tout ce qu'il contient seront supprimés le {date}. {name} est prévenu(e) par e-mail et peut garder son compte en se connectant d'ici là.",
        reason:
          "Motif (facultatif, visible dans Comptes en attente de suppression)",
        confirm: "Fermer le compte",
        done: "Le compte de {name} sera supprimé le {date}.",
        failed: "Impossible de fermer ce compte.",
      },
      refused: {
        title: "Action non autorisée ici",
        otherTenants:
          "{name} appartient aussi à une autre organisation ; ses données là-bas ne sont pas les vôtres à exporter ou à fermer. Un administrateur de la plateforme peut le faire, ou {name} depuis son compte.",
        alreadyScheduled:
          "Le compte de {name} est déjà programmé pour suppression.",
      },
    },
    messages: {
      emailPlaceholder: "Entrez l'email pour vérifier si l'utilisateur existe",
      userFound: "Utilisateur Trouvé : {name}",
      userFoundDescription:
        "Cet utilisateur existe et est membre de {count} organisation(s). Sélectionnez les rôles ci-dessous pour l'ajouter à cette organisation.",
      alreadyMember: "Déjà Membre",
      alreadyMemberDescription:
        "Cet utilisateur est déjà membre de cette organisation.",
      editUser: "Modifier l'utilisateur",
      userNotFound: "Utilisateur Non Trouvé",
      userNotFoundDescription:
        "Cet email n'est pas enregistré. Remplissez les détails ci-dessous pour créer un nouvel utilisateur.",
    },
    roleDescriptions: {
      admin: "Accès complet à l'organisation",
      customerAdmin: "Accès administratif",
      user: "Accès utilisateur standard",
      superAdmin: "Accès complet au système",
    },
  },
  organizations: {
    title: "Organisations",
    subtitle:
      "Les organisations dont vous faites partie. En quitter une conserve votre compte et toutes vos autres adhésions.",
    loading: "Chargement de vos organisations…",
    empty: "Vous ne faites partie d'aucune organisation.",
    joined: "membre depuis le {date}",
    onlyOrganization:
      "Votre seule organisation — fermez votre compte ci-dessous pour la quitter.",
    leaveAction: "Quitter",
    leftToast: "Vous avez quitté l'organisation.",
    dangerZone: "Zone sensible",
    closeHint:
      "Fermer votre compte vous retire de toutes les organisations et supprime votre compte au bout de 30 jours.",
    closeAction: "Fermer mon compte",
    deletionBlocksNavigation:
      "La suppression de votre compte est prévue le {date}. Conservez votre compte pour continuer à l'utiliser.",
    deletionScheduled: "La suppression de votre compte est prévue le {date}.",
    keepAccount: "Conserver mon compte",
    deletionCancelled: "Votre compte est conservé.",
    impacts: {
      lms_enrollments:
        "Vous perdez l'accès à {count} cours dans cette organisation",
      lms_certificates: "{count} certificat(s) restent valides et vérifiables",
      lms_authoredPublishedCourses:
        "{count} cours publié(s) dont vous êtes l'auteur demandent une décision",
      lms_authoredDraftCourses:
        "{count} cours en brouillon dont vous êtes propriétaire demandent une décision",
      lms_decks: "{count} paquet(s) de révision que vous avez créés",
      lms_clonedVoices: "{count} voix clonée(s) vous appartenant",
      lms_activeSubscription:
        "{count} abonnement(s) actif(s) dans cette organisation",
    },
    leave: {
      title: "Quitter {name} ?",
      subtitle:
        "Votre progression est conservée un temps : revenir la restaure.",
      loading: "Vérification de ce que vous perdez…",
      dormancy:
        "Si vous ne revenez pas avant le {date}, vos données d'apprentissage ici seront supprimées.",
      confirm: "Quitter l'organisation",
      transferTarget: "Identifiant du membre destinataire",
      decisionsOutstanding: "Répondez aux points ci-dessus avant de partir.",
      previewFailed: "Impossible de vérifier ce que vous perdez.",
      failed: "Impossible de quitter cette organisation.",
      actions: {
        transfer: "Transférer à un autre membre",
        keep: "Les laisser à l'organisation",
        unpublish: "Les dépublier",
        cancelAtPeriodEnd: "Résilier l'abonnement",
      },
    },
    close: {
      title: "Fermer votre compte",
      subtitle:
        "Cela vous retire de {count} organisation(s) et supprime votre compte.",
      grace:
        "Rien n'est supprimé aujourd'hui. Vous avez 30 jours pour changer d'avis : vous connecter annule la suppression.",
      checking: "Vérification de ce que vous possédez…",
      defaultPolicy:
        "Sans réponse, le contenu sera transféré à un administrateur de cette organisation.",
      export: "Télécharger mes données",
      exportFailed: "Impossible de préparer l'export de vos données.",
      confirmLabel: "Saisissez votre adresse e-mail pour confirmer",
      confirm: "Programmer la suppression",
      emailMismatch: "Ce n'est pas l'adresse e-mail de ce compte.",
      failed: "Impossible de programmer la suppression.",
    },
  },
  userProfile: {
    title: "Profil Utilisateur",
    fields: {
      name: "Nom",
      title: "Titre",
      about: "À propos",
      interests: "Centres d'intérêt",
      skills: "Compétences",
      socialNetworks: "Réseaux sociaux",
      timeZone: "Fuseau horaire",
    },
    timeZone: {
      automatic: "Automatique",
      change: "Modifier",
      search: "Rechercher un fuseau horaire…",
      empty: "Aucun fuseau horaire trouvé.",
      saved: "Fuseau horaire enregistré",
    },
  },
  actions: {
    confirm: "Confirmer",
    cancel: "Annuler",
    verify: "Vérifier",
    verifying: "Vérification en cours...",
    invite: "Inviter",
  },
  dataProtection: {
    title: "Protection des données",
    subtitle:
      "Ce que la plateforme fait des données personnelles, et où se règle chaque paramètre.",
    core: {
      yourself: {
        title: "Pour vous-même",
        export: "Exporter vos données",
        leave: "Quitter une organisation",
        close: "Fermer votre compte",
        where: "Mes organisations",
      },
      member: {
        title: "Pour un membre",
        export: "Exporter les données d'un membre",
        leave: "Retirer un membre de l'organisation",
        close: "Fermer le compte d'un membre",
        where: "Administration → Utilisateurs",
      },
      lifecycle: {
        title: "Cycle de vie des comptes",
        leftMembership:
          "Données conservées après avoir quitté une organisation",
        deletionGrace: "Délai de grâce avant l'effacement d'un compte",
        days90: "90 jours",
        days30: "30 jours",
        pendingDeletions: "Comptes en attente de suppression",
        emailActivity: "Activité e-mail (à qui, et si l’envoi est parti)",
      },
      legal: {
        title: "Pages légales",
        privacy: "Politique de confidentialité",
        terms: "Conditions d'utilisation",
        cookies: "Politique de cookies",
      },
    },
  },
  pendingDeletions: {
    title: "Comptes en attente de suppression",
    subtitle:
      "Les membres dont le compte sera supprimé : ils ont demandé sa fermeture, ou ont été avertis pour inactivité. Les plus proches d'abord.",
    account: "Compte",
    stage: "Statut",
    since: "Depuis",
    deletesOn: "Supprimé le",
    tenants: "Organisations",
    closureRequested: "Fermeture demandée",
    closedForInactivity: "Fermé pour inactivité",
    closedByAdmin: "Fermé par un administrateur",
    inactiveSince: "Inactif depuis le {date}",
    inactive: "Inactif",
    requestedOn: "Demandée le {date}",
    warnedOn: "Averti le {date}",
    unlessSignIn: "sauf s'il se reconnecte",
    loading: "Chargement…",
    empty: "Aucun compte n'est en attente de suppression.",
    failed: "Les comptes en attente de suppression n'ont pas pu être chargés.",
  },
  activity: {
    title: "Journal d'audit",
    subtitle:
      "Qui a fait quoi dans cet espace, et comment : sur le web, avec une clé d'API, par MCP ou par une tâche automatique.",
    kind: "Type",
    kindPlaceholder: "Type, ex. page",
    action: "Action",
    actionPlaceholder: "Action, ex. page.moved",
    from: "Du",
    to: "Au",
    search: "Filtrer",
    clear: "Afficher tout le monde",
    onlyPerson: "Seulement {name}",
    onlyPersonHint: "N'afficher que ce que cette personne a fait",
    when: "Quand",
    who: "Qui",
    how: "Comment",
    what: "Quoi",
    on: "Sur",
    loading: "Chargement…",
    failed: "L'activité n'a pas pu être chargée.",
    empty: "Rien d'enregistré pour l'instant.",
    more: "Afficher plus",
    job: "Tâche automatique",
    deletedUser: "Utilisateur supprimé",
    via: {
      web: "Web",
      api_key: "Clé d'API",
      mcp: "MCP",
      agent: "Agent",
      voice: "Voix",
      job: "Tâche",
      unknown: "Inconnu",
    },
  },
  emailActivity: {
    title: "Activité e-mail",
    subtitle:
      "Si chaque e-mail envoyé par cette organisation a été accepté par le serveur de messagerie. Les adresses sont masquées ; saisissez une adresse exacte pour la retrouver. Conservé 90 jours.",
    sentAt: "Envoyé",
    kind: "E-mail",
    recipient: "Destinataire",
    status: "Statut",
    allStatuses: "Tous les statuts",
    addressPlaceholder: "Adresse e-mail exacte",
    search: "Rechercher",
    previous: "Précédent",
    next: "Suivant",
    loading: "Chargement…",
    empty: "Aucun e-mail ne correspond.",
    failed: "L’activité e-mail n’a pas pu être chargée.",
    account: "Envoyé via",
    systemAccount: "Serveur de messagerie de la plateforme",
    smtpCode: "Code de réponse du serveur",
    errorClass: "Motif",
    messageId: "Message-ID",
    origin: "Envoyé par",
    acceptedMeans:
      "Accepté signifie que le serveur de messagerie a pris le message. Cela ne prouve pas qu’il est arrivé dans la boîte de réception.",
    statuses: { accepted: "Accepté", rejected: "Refusé", failed: "Échec" },
    origins: {
      workflow_run: "Ouvrir l’exécution du workflow",
      agent_run: "Ouvrir l’exécution de l’agent",
    },
    errors: {
      compose: "Le message n’a pas pu être construit",
      dial: "Le serveur de messagerie est injoignable",
      tls: "Le serveur de messagerie n’offre pas de connexion sécurisée",
      auth: "Le serveur de messagerie a refusé l’identification",
      timeout: "Le serveur de messagerie n’a pas répondu à temps",
      connection: "La connexion au serveur de messagerie a échoué",
      sender_rejected: "Le serveur de messagerie a refusé l’expéditeur",
      recipient_rejected: "Le serveur de messagerie a refusé le destinataire",
      message_rejected: "Le serveur de messagerie a refusé le message",
    },
    kinds: {
      core_password_reset: "Réinitialisation du mot de passe",
      core_password_set: "Définir votre mot de passe",
      core_email_verification: "Vérification de l’e-mail",
      core_signup_attempt: "Tentative d’inscription",
      core_membership_added: "Ajout à l’organisation",
      core_magic_link: "Lien de connexion",
      core_tenant_invitation: "Invitation",
      core_inactive_warning: "Avertissement d’inactivité",
      core_admin_closure: "Compte fermé par un administrateur",
      workflow_send_email: "E-mail de workflow",
      agent_send_email: "E-mail d’agent",
      agent_notification: "Notification d’agent",
      agent_cost_alert: "Alerte de coût",
      hub_contact_message: "Formulaire de contact",
    },
  },
};
