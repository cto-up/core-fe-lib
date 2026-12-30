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
    secondFactor: {
      members:
        "Tous les membres ont un second facteur. | {n} membre n'a pas de second facteur. | {n} membres n'ont pas de second facteur.",
      administrators:
        "Tous les administrateurs ont un second facteur. | {n} administrateur n'a pas de second facteur. | {n} administrateurs n'ont pas de second facteur.",
      effect:
        "Une fois ce réglage activé, qui n'en a pas en ajoute un avant de continuer.",
    },
    name: "Configuration de l'organisation",
    adminMax:
      "{max} au plus. Seul un super administrateur peut en mettre plus.",
    reasoning: "Raisonnement",
    reasoningDefault: "Par défaut du modèle",
    settings: "Paramètres (JSON)",
    settingsHint:
      "Facultatif. Les noms de paramètres du fournisseur. Vide : valeurs par défaut du modèle.",
    settingsInvalid:
      "Ce n'est pas un objet JSON valide : impossible d'enregistrer.",
    settingsTooLong:
      "{size} caractères ; la limite est de {limit}. Retirez des paramètres.",
    home: {
      title: "Configurations de l'organisation",
      createLabel: "Créer une configuration de l'organisation",
      empty: "Aucune configuration définie",
      available: "Configurations disponibles",
      unset: "{n} non définie(s)",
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
      mailServer: "Serveur de messagerie",
      noMailServer: "Aucun",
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
    plan: {
      title: "Forfait",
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
    agent: {
      badge: "Agent IA",
      hint: "Un agent IA ajouté par un administrateur. Il ne peut pas se connecter.",
      confirmDelete:
        "Supprimer l'agent IA « {name} » ? Ses clés cessent aussitôt de fonctionner.",
    },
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
      removedHint:
        "Retiré de cette organisation : aucun accès. Le réactiver lui rend la même appartenance et son historique.",
      reactivate: "Réactiver",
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
      nameRequired: "Champ requis et longueur maximale de 100",
    },
    actions: {
      delete: {
        title: "Supprimer l'utilisateur",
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
      secondFactor: {
        action: "Réinitialiser la double authentification",
        title: "Réinitialiser la double authentification de {name} ?",
        body: "Pour qui a perdu son téléphone ou sa clé. Ses seconds facteurs et codes de récupération sont retirés, et ses sessions fermées partout. {name} reçoit un e-mail, se connecte avec son mot de passe, puis en ajoute un nouveau. Vérifiez que la demande vient bien de {name}.",
        confirm: "Réinitialiser",
        done: "{name} peut se connecter avec son mot de passe et ajouter un nouveau second facteur.",
        failed: "Impossible de réinitialiser le second facteur.",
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
      erase: {
        action: "Effacer les données",
        title: "Effacer les données de {name} dans cette organisation ?",
        body: "Tout ce que cette organisation détient sur {name} est supprimé maintenant : progression, inscriptions, conversations et autre activité ici, puis l'appartenance elle-même. C'est définitif, et {name} ne pourra plus être réactivé(e) avec son historique. Son compte et ses autres organisations ne sont pas touchés ; pour effacer la personne de la plateforme, fermez son compte.",
        typeToConfirm: "Saisissez {email} pour confirmer",
        confirm: "Effacer définitivement",
        done: "Les données de {name} dans cette organisation ont été effacées.",
        failed: "Impossible d'effacer les données de ce membre.",
      },
      refused: {
        stillActive:
          "Seul un membre retiré peut être effacé. Retirez d'abord {name} de l'organisation.",
        title: "Action non autorisée ici",
        otherTenants:
          "{name} appartient aussi à une autre organisation ; cela toucherait aussi son compte là-bas, que vous ne gérez pas. Un administrateur de la plateforme peut le faire.",
        alreadyScheduled:
          "Le compte de {name} est déjà programmé pour suppression.",
      },
    },
    messages: {
      emailPlaceholder: "Entrez l'email pour vérifier si l'utilisateur existe",
      userFound: "Utilisateur Trouvé : {name}",
      formPartMissing:
        "Une partie de ce formulaire n'a pas pu être chargée. Vous pouvez quand même enregistrer la personne.",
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
    switchAction: "Basculer",
    switchTo: "Basculer vers {name}",
    current: "Actuelle",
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
      core_apiKeys:
        "{count} clé(s) API cessent de fonctionner, avec les intégrations qui les utilisent",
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
      office_private:
        "Les cartes et notes privées restent privées : personne ne les reçoit, et elles sont supprimées avec le reste des données.",
    },
    leave: {
      title: "Quitter {name} ?",
      subtitle:
        "Votre progression est conservée un temps : revenir la restaure.",
      loading: "Vérification de ce que vous perdez…",
      dormancy:
        "Si vous ne revenez pas avant le {date}, vos données d'apprentissage ici seront supprimées.",
      confirm: "Quitter l'organisation",
      giveTo: "Confier à",
      findPerson: "Chercher une personne",
      noPerson: "Personne à ce nom.",
      keepAsIs: "Laisser tel quel",
      afterDate: "Après le {date} : {note}",
      targetGone:
        "{name} ne peut plus reprendre ce travail. Choisissez quelqu'un d'autre.",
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
      scim: "Annuaire de l'entreprise",
      unknown: "Inconnu",
    },
  },
  emailNotSent: {
    sender_stopped:
      "Ajouté. Aucun e-mail n’est parti : nos e-mails sont arrêtés. Dites-lui de se connecter sur {site}.",
    address_bounced:
      "Ajouté. Aucun e-mail n’est parti : cette adresse a été refusée le {date}. Vérifiez comment elle s’écrit.",
    address_complained:
      "Ajouté. Aucun e-mail n’est parti : cette personne a signalé notre e-mail comme spam. Dites-lui de se connecter sur {site}.",
    daily_limit:
      "Ajouté. Aucun email n'est parti : la limite d'emails par jour de votre organisation est atteinte. Dites-lui de se connecter sur {site}.",
    other:
      "Ajouté. L’e-mail n’est pas parti. Dites-lui de se connecter sur {site}.",
  },
  organizationEmail: {
    title: "E-mail de l’organisation",
    subtitle:
      "Envoyez les invitations, les réunions et les rappels depuis votre adresse plutôt que la nôtre.",
    loading: "Chargement…",
    failed: "Les réglages n’ont pas pu être chargés. Rechargez la page.",
    notEmailed:
      "Pas envoyé par e-mail : votre organisation n’a pas de serveur de messagerie.",
    forbidden:
      "Cette page appartient à une organisation : ouvrez-la à l’adresse de l’organisation, en tant que l’un de ses administrateurs.",
    leavesFrom: "Les e-mails partent de {from}",
    leavesSince: "Les e-mails partent de {from} depuis le {date}",
    leavesNowhere: "Les e-mails de votre organisation ne partent pas",
    unreadable:
      "Les réglages de votre serveur ne peuvent pas être lus. Donnez-les à nouveau ci-dessous, ou utilisez notre adresse.",
    failing: "Aucun envoi depuis le {since} : {why}",
    notSent: "1 email n'est pas parti. | {n} emails ne sont pas partis.",
    banner: {
      missing:
        "Votre organisation n’a pas de serveur de messagerie : ses e-mails ne partent pas tant que vous n’en ajoutez pas un.",
      notSent:
        "1 e-mail non envoyé depuis le {since}. | {n} e-mails non envoyés depuis le {since}.",
      add: "Ajouter un serveur de messagerie",
    },
    membersOurs:
      "Les e-mails de mot de passe et de connexion de vos membres partent par votre serveur. Ceux de vos administrateurs, et des personnes qui sont aussi dans une autre organisation, partent de {from}.",
    noResets:
      "Tant que cela dure, vos membres ne peuvent pas réinitialiser leur mot de passe.",
    accountEmails: "Tous les e-mails à nos membres",
    accountEmailsHelp:
      "Les réinitialisations de mot de passe et les liens de connexion des personnes qui ne sont que dans cette organisation partent aussi par votre serveur, quel que soit le domaine de leur adresse. Si votre serveur tombe en panne, elles ne peuvent pas réinitialiser leur mot de passe. Ceux de vos administrateurs partent toujours de la plateforme.",
    accountEmailsRequired: "Exigé par la plateforme.",
    alwaysOurs:
      "Les e-mails de mot de passe et de connexion partent toujours de {from}, pour que personne ne soit bloqué quand votre serveur est en panne.",
    dnsMissing:
      "{domain} ne publie pas {records} : beaucoup d’e-mails iront dans les spams. Demandez à la personne qui gère votre domaine de les ajouter. Vous pouvez continuer sans.",
    reset: "Utiliser l’adresse de la plateforme",
    resetConfirm:
      "Les e-mails de votre organisation partent à nouveau de {from}, dès maintenant. Les réglages de votre serveur sont supprimés.",
    codeSent: "Nous avons écrit à {to}. Saisissez les 6 chiffres pour activer",
    codeHelp:
      "Les e-mails partiront de {from}. Le code est valable jusqu’à {time}. Rien dans votre boîte ? Regardez dans les spams.",
    confirm: "Activer",
    confirmed: "Les e-mails de votre organisation partent par votre serveur",
    sendAgain: "Renvoyer",
    sentAgain: "Un autre code est en route. Le premier ne fonctionne plus.",
    edit: "Modifier les réglages",
    backToCode: "Revenir au code",
    formTitle: "Votre serveur de messagerie",
    which: "Compte d’envoi",
    another: "Un autre serveur",
    fields: {
      host: "Serveur",
      port: "Port",
      username: "Nom d’utilisateur",
      password: "Mot de passe",
      from: "Adresse d’envoi",
      fromName: "Nom affiché",
    },
    help: {
      port: "En général 587, ou 465",
      username: "Souvent l’adresse e-mail complète",
      password:
        "Avec la double authentification, un mot de passe d’application",
      passwordKept: "Laissez vide pour garder l’actuel",
    },
    test: "Envoyer un test",
    testing: "Envoi…",
    testHelp:
      "Nous vous envoyons un code par ce serveur. Rien ne change tant que vous ne l’avez pas saisi.",
    replyTo: "Les réponses vont à",
    replyToHelp:
      "Un e-mail envoyé par une personne lui renvoie les réponses. Les autres : à cette adresse ou, si elle est vide, à {from}.",
    save: "Enregistrer",
    saved: "Enregistré",
    dailyMax: "Au plus par jour",
    dailyMaxHelp:
      "Indiquez la limite de votre fournisseur, pour qu'il ne vous bloque pas. Un email à 3 personnes compte pour 3, qu'il vienne d'ici, d'un workflow ou d'un agent. Vide : pas de limite.",
    sentToday: "1 email envoyé aujourd'hui. | {n} emails envoyés aujourd'hui.",
    sentOf: "{n} emails envoyés aujourd'hui sur {max}.",
    limitReached:
      "{n} emails envoyés aujourd'hui sur {max} : plus rien ne part avant minuit UTC.",
    serverAnswer: "Réponse du serveur : {answer}",
    refusals: {
      daily_max_invalid:
        "Indiquez un nombre d'emails, ou rien pour ne pas avoir de limite.",
      daily_max_platform:
        "Une limite par jour demande votre propre serveur de messagerie.",
      auth: "Le serveur a refusé le nom d’utilisateur ou le mot de passe.",
      dial: "Le serveur est injoignable. Vérifiez son nom et son port.",
      timeout:
        "Le serveur n’a pas répondu à temps. Vérifiez son nom et son port.",
      host_refused:
        "Ce serveur est sur un réseau privé, ce qui n’est pas autorisé ici.",
      host_invalid: "Donnez le nom du serveur et son port.",
      tls: "Le serveur n’offre pas de connexion sécurisée sur ce port. Essayez 587 ou 465.",
      username_required: "Donnez le nom d’utilisateur du serveur.",
      password_required:
        "Donnez à nouveau le mot de passe : le serveur ou le nom d’utilisateur a changé.",
      from_invalid: "Ce n’est pas une adresse e-mail.",
      reply_to_invalid: "Ce n’est pas une adresse e-mail.",
      sender_rejected:
        "Le serveur n’autorise pas ce nom d’utilisateur à envoyer depuis cette adresse.",
      recipient_rejected:
        "Le serveur a refusé d’écrire à votre propre adresse.",
      message_rejected: "Le serveur a refusé le message.",
      connection:
        "La connexion au serveur a échoué. Vérifiez son nom, son port et le mot de passe.",
      connection_unknown: "Ce compte n’existe plus. Choisissez-en un autre.",
      account_unavailable:
        "Le mot de passe de ce compte ne peut pas être lu. Donnez-le à nouveau dans Connexions.",
      sign_in_again:
        "Cette boîte doit être connectée à nouveau. Ouvrez-la dans Connexions et choisissez Connecter.",
      bounced:
        "Votre propre adresse a été refusée aujourd’hui. Réessayez demain, ou demandez à un autre administrateur.",
      not_configured:
        "Cette installation ne peut pas garder le serveur d’une organisation.",
      too_many_tests:
        "Cinq tests ont été envoyés dans la dernière heure. Réessayez plus tard.",
      code_wrong:
        "Ce n’est pas le code envoyé. | Ce n’est pas le code envoyé. Il reste un essai. | Ce n’est pas le code envoyé. Il reste {n} essais.",
      code_expired: "Ce code n’est plus valable. Envoyez un autre test.",
    },
  },
  mailSender: {
    title: "Expéditeur des e-mails",
    subtitle:
      "Ce qui est revenu des e-mails envoyés par la plateforme ces 7 derniers jours. Le fournisseur peut suspendre le compte au-delà de 2 % d’adresses refusées ou de 0,2 % de signalements comme spam.",
    loading: "Chargement…",
    failed: "Les chiffres n’ont pas pu être chargés. Rechargez la page.",
    empty: "Rien d’envoyé.",
    isOpen: "Les e-mails partent normalement",
    openMeans:
      "Ils s’arrêtent d’eux-mêmes au-delà de 1,5 % d’adresses refusées, ou de deux signalements dépassant 0,1 %. Les super-administrateurs sont prévenus à 1 %.",
    stoppedBy: {
      bounces: "Arrêtés le {date} : trop d’adresses refusées",
      complaints: "Arrêtés le {date} : trop de signalements comme spam",
      person: "Arrêtés par un super-administrateur le {date}",
    },
    stoppedMeans:
      "L’inscription, les invitations et les invités ne reçoivent aucun e-mail. Les membres qui se sont déjà connectés reçoivent les leurs.",
    stop: "Arrêter les e-mails",
    stopConfirm:
      "L’inscription se ferme, et les invitations et les invités ne reçoivent aucun e-mail, jusqu’à la réouverture. Les membres qui se sont déjà connectés reçoivent toujours les leurs.",
    open: "Rouvrir",
    openConfirm:
      "L’inscription et les invitations écrivent à nouveau. Les chiffres repartent de zéro. Cherchez d’abord la cause des refus, sinon tout s’arrêtera à nouveau.",
    sent7d: "Envoyés en 7 jours",
    sent: "Envoyés",
    bounced: "Adresses refusées",
    complained: "Signalements comme spam",
    bounceLimit: "{rate}, arrêt au-delà de 1,5 %",
    complaintLimit: "{rate}, arrêt au-delà de 0,1 %",
    byKind: "Type d’e-mail",
    byTenant: "Organisation",
    noTenant: "Aucune organisation",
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
    allSenders: "Tous les expéditeurs",
    otherAccount: "Un autre compte",
    smtpCode: "Code de réponse du serveur",
    errorClass: "Motif",
    messageId: "Message-ID",
    origin: "Envoyé par",
    acceptedMeans:
      "Accepté signifie que le serveur de messagerie a pris le message. Cela ne prouve pas qu’il est arrivé dans la boîte de réception.",
    statuses: {
      accepted: "Accepté",
      rejected: "Refusé",
      failed: "Échec",
      bounced: "Adresse inexistante",
      complained: "Signalé comme spam",
      suppressed: "Non envoyé",
    },
    notSent: {
      daily_limit:
        "Non envoyé : la limite d'emails par jour de votre organisation était atteinte.",
      bounced: "Non envoyé : cette adresse a été refusée le {date}.",
      complained:
        "Non envoyé : cette personne a signalé notre e-mail comme spam le {date}. Elle reçoit toujours ce qu’elle demande, comme une réinitialisation de mot de passe.",
      sender_stopped:
        "Non envoyé : les e-mails aux personnes qui ne se sont jamais connectées sont arrêtés pour l’instant.",
    },
    bouncedMeans:
      "L’adresse n’existe pas. Aucun autre e-mail ne lui est envoyé.",
    writeAgain: "Écrire à nouveau",
    writeAgainHelp:
      "Si l’adresse existe à nouveau, le prochain e-mail part. Un autre refus l’arrête à nouveau.",
    writeAgainDone: "Le prochain e-mail à cette adresse partira.",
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
      account_unavailable:
        "Le compte e-mail de l’organisation ne peut pas être lu",
      no_mail_server:
        "Votre organisation n’a pas de serveur de messagerie, et la plateforme en exige un",
      sign_in_again:
        "La boîte e-mail de l’organisation doit être connectée à nouveau",
      bounced: "L’adresse n’existe pas",
      complained: "Signalé comme spam",
      sender_stopped:
        "Nos e-mails sont arrêtés pour les personnes qui ne se sont jamais connectées",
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
      core_organization_email_test: "Test de votre serveur de messagerie",
      core_organization_email_failing: "Alerte sur votre serveur de messagerie",
      core_organization_email_limit: "Alerte sur votre limite par jour",
      core_mail_sender_alert: "Alerte sur l’expéditeur des e-mails",
      workflow_send_email: "E-mail de workflow",
      agent_send_email: "E-mail d’agent",
      agent_notification: "Notification d’agent",
      agent_cost_alert: "Alerte de coût",
      hub_contact_message: "Formulaire de contact",
    },
  },
};
