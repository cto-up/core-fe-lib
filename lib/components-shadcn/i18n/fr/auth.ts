export default {
  showPassword: "Afficher le mot de passe",
  hidePassword: "Masquer le mot de passe",
  error: "Erreur d'Authentification",
  noAccess: {
    title: "Accès Requis",
    subtitle: "Vous n'avez pas encore accès à cette organisation",
    message1:
      "Votre compte est authentifié, mais vous devez demander l'accès à",
    message2: "pour continuer.",
    message3:
      "Veuillez contacter votre administrateur pour vous accorder l'accès à cette organisation.",
    signedInAs: "Connecté en tant que",
    signOutButton: "Se déconnecter",
    contactAdminButton: "Contacter l'administrateur",
    emailSubject: "Demande d'accès pour {tenantName}",
    emailBody:
      "Bonjour,\n\nJe souhaiterais demander l'accès à {tenantName}.\n\nMon email : {userEmail}\n\nMerci.",
  },
  alreadySignedIn: {
    title: "Vous êtes déjà connecté",
    subtitle: "Une session est déjà active dans ce navigateur.",
    signedInAs: "Connecté en tant que",
    continueButton: "Continuer",
    switchButton: "Se connecter avec un autre compte",
    switching: "Déconnexion...",
    toastTitle: "Déjà connecté",
    toastDescription: "Nous vous ramenons là où vous en étiez.",
  },
  // Kratos redirects here (selfservice.flows.error.ui_url) when a flow
  // dies before it can render — expired, interrupted, or traits rejected.
  flowError: {
    title: "Connexion impossible à finaliser",
    subtitle: "Aucune modification n'a été apportée à votre compte.",
    generic:
      "La tentative de connexion a expiré ou a été interrompue. Recommencer suffit généralement.",
    reference: "Référence",
    retry: "Retour à la connexion",
  },
  // Where a social sign-in round-trip lands: the identity exists, the
  // tenant membership is being attached. See ADR 039 in the lms repo.
  socialCallback: {
    working: {
      title: "Finalisation de la connexion",
      body: "Configuration de votre compte…",
    },
    denied: {
      title: "Cet espace est sur invitation",
      body: "Votre compte est bien connecté, mais cet espace n'accepte pas les inscriptions libres. Demandez une invitation à un administrateur.",
    },
    failed: {
      title: "Connexion impossible à finaliser",
      body: "Votre compte a été créé, mais nous n'avons pas pu le rattacher à cet espace. Réessayez dans un instant.",
    },
    backToSignIn: "Retour à la connexion",
  },
  welcome: {
    title: "Bienvenue chez {name}",
    askInvite: "Nouveau ? Demandez une invitation à votre administrateur.",
    poweredBy: "Propulsé par",
    privacy: "Confidentialité",
    terms: "Conditions",
    legal: "Mentions légales",
  },
  signIn: {
    title: "Connexion",
    subtitle: "Connectez-vous pour accéder à votre compte",
    emailLabel: "Adresse e-mail",
    passwordLabel: "Mot de passe",
    loginButton: "Se connecter",
    forgotPassword: "Mot de passe oublié ?",
    noAccount: "Vous n'avez pas encore de compte ?",
    signUpLink: "Inscrivez-vous",
    // Social sign-in buttons are rendered from the Kratos login flow; the
    // provider name is substituted at runtime.
    continueWith: "Continuer avec {provider}",
    orContinueWith: "ou",
    // Replaces Kratos's own wording for message 1010016 — an email that
    // already belongs to a password account. Reassure, don't report.
    linkAccount:
      "Vous avez déjà un compte avec {email}. Saisissez votre mot de passe une fois et nous y rattacherons {provider} — la prochaine fois, un clic suffira.",
  },
  sso: {
    changeEmail: "Modifier",
    continue: "Continuer",
    otherWay: "Se connecter autrement",
    tooMany:
      "Trop de tentatives depuis votre réseau. Réessayez dans une minute.",
    unreachable:
      "La connexion de votre organisation est injoignable. Réessayez.",
    refusedTitle: "Nous n'avons pas pu vous connecter",
    reference: "Référence pour votre administrateur : {reference}",
    tryAgain: "Réessayer",
    refusals: {
      sso_start_again:
        "Cette connexion a pris trop de temps, ou a commencé dans un autre navigateur. Réessayez.",
      sso_no_email:
        "La connexion de votre organisation n'a envoyé aucune adresse e-mail. Votre administrateur peut corriger cela.",
      sso_domain_not_allowed:
        "Votre adresse e-mail est sur un domaine que votre organisation n'a pas vérifié ici. Votre administrateur peut l'ajouter.",
      sso_disabled_in_directory:
        "Votre organisation a désactivé votre compte. Contactez votre administrateur.",
      sso_platform_account:
        "Votre compte est celui d'un membre de l'équipe de la plateforme, et ne peut pas servir ainsi.",
      sso_other_person:
        "Cette adresse e-mail appartenait à quelqu'un d'autre ici. Votre administrateur peut régler cela dans Connexion d'entreprise.",
      sso_refused_by_provider:
        "La connexion de votre organisation a refusé. Demandez à votre administrateur l'accès à cette application.",
      sso_provider_down:
        "La connexion de votre organisation ne répond pas. Le problème est là-bas, pas ici. Réessayez dans quelques minutes.",
      sso_answer_refused:
        "La réponse de la connexion de votre organisation n'a pas pu être acceptée. Votre administrateur peut vérifier la connexion.",
      sso_required:
        "Votre organisation vous demande de vous connecter avec son propre compte.",
      membership_inactive:
        "Un administrateur a retiré votre accès. Demandez-lui de le rendre.",
      other:
        "Un problème est survenu. Réessayez, ou contactez votre administrateur.",
    },
    administrator: {
      sso_kept_out:
        "L'annuaire de votre entreprise a désactivé cette personne. Réactivez-la d'abord là-bas.",
      sso_last_password_keeper:
        "C'est la dernière personne qui garde un mot de passe alors que la connexion d'entreprise est obligatoire. Choisissez-en une autre d'abord, dans Connexion d'entreprise.",
    },
    renew: {
      title: "Reconnectez-vous",
      working: "Nous ouvrons la connexion de votre organisation…",
      done: "Vous êtes connecté. Vous pouvez fermer cet onglet.",
    },
    session: {
      soon: "Votre connexion se termine dans 1 minute. | Votre connexion se termine dans {minutes} minutes.",
      stay: "Rester connecté",
      hide: "Masquer",
      over: "Votre connexion est terminée. Ce que vous faites n'est plus enregistré.",
      again: "Se reconnecter",
      title: "Reconnectez-vous",
      kept: "Votre connexion est terminée. Elle s'ouvre dans un nouvel onglet ; cette page reste telle quelle, et reprend ensuite.",
      later: "Plus tard",
      refusedTitle: "La connexion n'a pas fonctionné",
      refused:
        "Vous êtes revenu de la connexion de votre organisation, et elle est toujours demandée. Réessayez, ou donnez ce code à votre administrateur : sso_required.",
      signOut: "Se déconnecter",
    },
  },
  publicForm: {
    addressUnreachable:
      "Nous ne pouvons pas écrire à cette adresse. Est-elle bien écrite ?",
    checkFailed:
      "La vérification contre les robots a échoué. Rechargez la page et réessayez.",
    tooManyAddresses:
      "Trop de demandes depuis votre réseau. Réessayez dans {minutes} minutes.",
    signUpPaused:
      "L’inscription est suspendue pour l’instant. Réessayez plus tard.",
    emailRequired: "Saisissez votre adresse e-mail.",
  },
  signUp: {
    title: "Inscription",
    subtitle: "Créez votre compte",
    magicLinkSubtitle: "Saisissez vos informations pour commencer",
    nameLabel: "Nom",
    nameRequired: "Le nom est requis",
    emailLabel: "Adresse e-mail",
    emailInvalid: "Veuillez saisir une adresse e-mail valide",
    continueButton: "Continuer",
    haveAccount: "Vous avez déjà un compte ?",
    signInLink: "Connectez-vous",
    disabled: "L'inscription est désactivée",
    checkEmail: "Vérifiez votre e-mail",
    universalMessage:
      "Nous avons envoyé un lien sécurisé ou un code si cette adresse e-mail est associée à un compte.",
    emailSentTo: "Envoyé à :",
    nextSteps: "Que faire ensuite :",
    step1: "Consultez votre boîte de réception",
    step2: "Cliquez sur le lien sécurisé que nous vous avons envoyé",
    step3:
      "Vous serez connecté automatiquement et pourrez définir votre mot de passe",
    changeEmail: "Vous avez saisi la mauvaise adresse e-mail ?",
    backToSignIn: "Retour à la connexion",
    secureExplainer:
      "Nous vous enverrons un lien sécurisé pour continuer. Aucun mot de passe requis — le lien vous permet de définir votre mot de passe une fois connecté.",
    spamHint:
      "Vous ne voyez pas l'e-mail ? Pensez à vérifier votre dossier spam ou courrier indésirable.",
    resendButton: "Renvoyer l'e-mail",
    resending: "Envoi en cours...",
    resendCooldown: "Renvoyer dans {seconds}s",
    notifications: {
      resent: "E-mail renvoyé",
      validationError: "Veuillez vérifier vos saisies.",
      error: "Une erreur s'est produite. Veuillez réessayer.",
    },
  },
  emailVerification: {
    loading: {
      title: "Vérification de votre e-mail...",
      subtitle:
        "Veuillez patienter pendant que nous confirmons votre adresse e-mail.",
    },
    success: {
      title: "E-mail vérifié avec succès !",
      subtitle:
        "Votre adresse e-mail a été confirmée. Vous avez maintenant un accès complet à votre compte.",
      continueButton: "Continuer vers le tableau de bord",
      signInButton: "Se connecter",
    },
    error: {
      title: "La vérification a échoué",
      noToken:
        "Aucun jeton de vérification fourni. Veuillez vérifier le lien dans votre e-mail.",
      network: "Erreur réseau. Veuillez vérifier votre connexion et réessayer.",
      resendHelpText: "Besoin d'un nouveau lien de vérification ?",
      resendButton: "Renvoyer l'e-mail de vérification",
      resending: "Envoi en cours...",
      resendCooldown: "Renvoyer dans {seconds}s",
      backToSignIn: "Retour à la connexion",
      contactSupport: "Contacter le support",
    },
    expired: {
      title: "Lien de vérification expiré",
      subtitle:
        "Ce lien de vérification a expiré pour des raisons de sécurité. Les liens de vérification sont valides pendant 24 heures.",
      getNewLinkButton: "Obtenir un nouveau lien de vérification",
      backToSignIn: "Retour à la connexion",
    },
    toasts: {
      success: "E-mail vérifié avec succès !",
      resendSuccess:
        "E-mail de vérification envoyé ! Veuillez consulter votre boîte de réception.",
      networkError: "Erreur réseau. Veuillez réessayer.",
      resendFailed: "Impossible de renvoyer l'e-mail de vérification.",
    },
  },
  passwordReset: {
    title: "Réinitialiser le mot de passe",
    emailLabel: "E-mail",
    newPasswordLabel: "Nouveau mot de passe",
    resetButton: "Réinitialiser le mot de passe",
    sending: "Envoi en cours...",
    emailSent: "E-mail de réinitialisation de mot de passe envoyé",
    emailSentDescription:
      "Veuillez vérifier votre e-mail pour les instructions de réinitialisation du mot de passe.",
    error: "Échec de l'envoi de l'e-mail de réinitialisation de mot de passe",
    success: "Mot de passe réinitialisé avec succès",
    checkEmailTitle: "Vérifiez votre e-mail",
    checkEmailDescription:
      "Si un compte existe pour cette adresse, nous vous avons envoyé un lien sécurisé pour réinitialiser votre mot de passe.",
    emailSentTo: "Envoyé à :",
    spamHint:
      "Vous ne voyez pas l'e-mail ? Pensez à vérifier votre dossier spam ou courrier indésirable.",
    closePageHint:
      "Ouvrez le lien pour définir un nouveau mot de passe. Vous pouvez maintenant fermer cette page.",
  },
  recovery: {
    title: "Définir votre mot de passe",
    activatingLink: "Activation du lien de récupération...",
    pleaseSetPassword: "Veuillez définir votre mot de passe",
    newPasswordLabel: "Nouveau mot de passe",
    newPasswordPlaceholder: "Entrez votre nouveau mot de passe",
    confirmPasswordLabel: "Confirmer le mot de passe",
    confirmPasswordPlaceholder: "Confirmez votre nouveau mot de passe",
    setPasswordButton: "Définir le mot de passe",
    settingPassword: "Définition du mot de passe...",
    mismatchedPasswords: "Mots de passe incompatibles",
    passwordTooShort: "Le mot de passe doit contenir au moins 8 caractères",
    passwordsDoNotMatch: "Les mots de passe ne correspondent pas",
    invalidLink:
      "Lien de récupération invalide. Paramètres requis manquants (flux ou jeton).",
    invalidToken: "Le lien de récupération est invalide.",
    csrfTokenError: "Échec de l'extraction du jeton CSRF du flux de paramètres",
    sessionExpired:
      "Session expirée. Veuillez demander un nouveau lien de récupération.",
    processingError:
      "Échec du traitement du lien de récupération. Veuillez réessayer.",
    failedToSetPassword: "Échec de la définition du mot de passe",
    passwordSetSuccess:
      "Mot de passe défini avec succès ! Redirection vers la connexion...",
    requestNewLink:
      "Veuillez demander un nouveau lien de réinitialisation de mot de passe.",
    linkExpired: "Ce lien a expiré ou a déjà été utilisé.",
    linkExpiredOnly: "Ce lien a expiré.",
    linkAlreadyUsed: "Ce lien a déjà été utilisé.",
    cookiesBlocked:
      "Votre navigateur bloque les cookies, dont cette page a besoin pour vous connecter. Autorisez les cookies pour ce site, puis rouvrez le lien.",
    requestNewLinkButton: "Demander un nouveau lien",
    diagnosticsTitle: "Détails techniques",
    diagnosticsCopy: "Copier les détails",
    diagnosticsCopied: "Copié",
    continuePrompt:
      "Confirmez ci-dessous pour finaliser l'ouverture de votre compte.",
    continueBody: "Votre lien est prêt. Confirmez pour ouvrir votre compte.",
    continueButton: "Continuer",
    conflictTitle: "Vous êtes déjà connecté",
    conflictSignedInAs: "Connecté en tant que",
    conflictBody:
      "Si ce lien a été envoyé à une autre adresse, déconnectez-vous d'abord — sinon vous changeriez le mot de passe du compte ci-dessus.",
    conflictUseLink: "Se déconnecter et ouvrir le lien",
    conflictContinue: "Continuer avec ce compte",
    conflictSignOutFailed:
      "Nous n'avons pas pu vous déconnecter. Déconnectez-vous depuis le menu, puis rouvrez le lien.",
  },
  securitySettings: {
    title: "Paramètres de Sécurité",
    subtitle:
      "Gérez la sécurité de votre compte et l'authentification multi-facteurs",
    signedInAs: "Connecté en tant que {email}",
    required: {
      title: "Ajoutez un second facteur pour continuer",
      message:
        "Votre organisation le demande. Configurez ci-dessous une application d'authentification ou une clé de sécurité, puis continuez.",
      goOn: "Continuer",
    },
    otherAccount: {
      title: "L'application utilise un autre compte",
      message:
        "Pour modifier la sécurité du compte utilisé dans l'application, connectez-vous ici avec ce compte. Le compte actuel sera déconnecté de ce navigateur.",
      switch: "Changer de compte",
    },
  },
  loginSuccess: "Connexion réussie",
  logoutSuccess: "Déconnexion réussie",
  success: "Succès",
};
