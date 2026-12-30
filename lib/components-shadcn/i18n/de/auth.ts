export default {
  error: "Authentifizierungsfehler",
  noAccess: {
    title: "Zugriff erforderlich",
    subtitle: "Sie haben noch keinen Zugriff auf diese Organisation",
    message1:
      "Ihr Konto ist authentifiziert, aber Sie müssen Zugriff anfordern auf",
    message2: "um fortzufahren.",
    message3:
      "Bitte wenden Sie sich an Ihren Administrator, um Ihnen Zugriff auf diese Organisation zu gewähren.",
    signedInAs: "Angemeldet als",
    signOutButton: "Abmelden",
    contactAdminButton: "Administrator kontaktieren",
    emailSubject: "Zugriffsanfrage für {tenantName}",
    emailBody:
      "Hallo,\n\nich möchte Zugriff auf {tenantName} anfordern.\n\nMeine E-Mail-Adresse: {userEmail}\n\nVielen Dank.",
  },
  alreadySignedIn: {
    title: "Sie sind bereits angemeldet",
    subtitle: "In diesem Browser ist bereits eine Sitzung aktiv.",
    signedInAs: "Angemeldet als",
    continueButton: "Weiter",
    switchButton: "Mit einem anderen Konto anmelden",
    switching: "Abmelden...",
    toastTitle: "Bereits angemeldet",
    toastDescription: "Wir bringen Sie dorthin zurück, wo Sie aufgehört haben.",
  },
  // Kratos redirects here (selfservice.flows.error.ui_url) when a flow
  // dies before it can render — expired, interrupted, or traits rejected.
  flowError: {
    title: "Anmeldung konnte nicht abgeschlossen werden",
    subtitle: "An Ihrem Konto wurde nichts geändert.",
    generic:
      "Der Anmeldeversuch ist abgelaufen oder wurde unterbrochen. Ein neuer Versuch behebt das meist.",
    reference: "Referenz",
    retry: "Zurück zur Anmeldung",
  },
  // Where a social sign-in round-trip lands: the identity exists, the
  // tenant membership is being attached. See ADR 039 in the lms repo.
  socialCallback: {
    working: {
      title: "Anmeldung wird abgeschlossen",
      body: "Ihr Konto wird eingerichtet…",
    },
    denied: {
      title: "Dieser Bereich ist nur auf Einladung",
      body: "Ihr Konto ist angemeldet, aber dieser Bereich erlaubt keine Selbstregistrierung. Bitten Sie eine Administratorin oder einen Administrator um eine Einladung.",
    },
    failed: {
      title: "Anmeldung konnte nicht abgeschlossen werden",
      body: "Ihr Konto wurde erstellt, konnte diesem Bereich aber nicht zugeordnet werden. Bitte versuchen Sie es gleich noch einmal.",
    },
    backToSignIn: "Zurück zur Anmeldung",
  },
  welcome: {
    title: "Willkommen bei {name}",
    askInvite: "Neu hier? Bitten Sie Ihre Administration um eine Einladung.",
    poweredBy: "Bereitgestellt von",
    privacy: "Datenschutz",
    terms: "Nutzungsbedingungen",
    legal: "Rechtliches",
  },
  signIn: {
    title: "Anmelden",
    subtitle: "Melden Sie sich an, um auf Ihr Konto zuzugreifen",
    emailLabel: "E-Mail-Adresse",
    passwordLabel: "Passwort",
    loginButton: "Anmelden",
    forgotPassword: "Passwort vergessen?",
    noAccount: "Sie haben noch kein Konto?",
    signUpLink: "Registrieren",
    // Social sign-in buttons are rendered from the Kratos login flow; the
    // provider name is substituted at runtime.
    continueWith: "Weiter mit {provider}",
    orContinueWith: "oder",
    // Replaces Kratos's own wording for message 1010016 — an email that
    // already belongs to a password account. Reassure, don't report.
    linkAccount:
      "Sie haben bereits ein Konto mit {email}. Geben Sie einmal Ihr Passwort ein, dann verknüpfen wir {provider} damit — beim nächsten Mal genügt ein Klick.",
  },
  sso: {
    changeEmail: "Ändern",
    continue: "Weiter",
    otherWay: "Anders anmelden",
    tooMany:
      "Zu viele Versuche aus Ihrem Netzwerk. Versuchen Sie es in einer Minute erneut.",
    unreachable:
      "Die Anmeldung Ihrer Organisation ist nicht erreichbar. Versuchen Sie es erneut.",
    refusedTitle: "Die Anmeldung war nicht möglich",
    reference: "Referenz für Ihren Administrator: {reference}",
    tryAgain: "Erneut versuchen",
    refusals: {
      sso_start_again:
        "Diese Anmeldung hat zu lange gedauert oder wurde in einem anderen Browser begonnen. Versuchen Sie es erneut.",
      sso_no_email:
        "Die Anmeldung Ihrer Organisation hat keine E-Mail-Adresse gesendet. Ihr Administrator kann das beheben.",
      sso_domain_not_allowed:
        "Ihre E-Mail-Adresse gehört zu einer Domain, die Ihre Organisation hier nicht bestätigt hat. Ihr Administrator kann sie hinzufügen.",
      sso_disabled_in_directory:
        "Ihre Organisation hat Ihr Konto deaktiviert. Wenden Sie sich an Ihren Administrator.",
      sso_platform_account:
        "Ihr Konto gehört zum Team der Plattform und kann so nicht verwendet werden.",
      sso_other_person:
        "Diese E-Mail-Adresse gehörte hier einer anderen Person. Ihr Administrator kann das unter Unternehmensanmeldung klären.",
      sso_refused_by_provider:
        "Die Anmeldung Ihrer Organisation hat abgelehnt. Bitten Sie Ihren Administrator um Zugang zu dieser App.",
      sso_provider_down:
        "Die Anmeldung Ihrer Organisation antwortet nicht. Das Problem liegt dort, nicht hier. Versuchen Sie es in einigen Minuten erneut.",
      sso_answer_refused:
        "Die Antwort der Anmeldung Ihrer Organisation konnte nicht angenommen werden. Ihr Administrator kann die Verbindung prüfen.",
      sso_required:
        "Ihre Organisation verlangt die Anmeldung mit ihrem eigenen Konto.",
      membership_inactive:
        "Ein Administrator hat Ihren Zugang entfernt. Bitten Sie ihn, ihn wiederherzustellen.",
      other:
        "Etwas ist schiefgelaufen. Versuchen Sie es erneut oder fragen Sie Ihren Administrator.",
    },
    administrator: {
      sso_kept_out:
        "Das Verzeichnis Ihres Unternehmens hat diese Person deaktiviert. Aktivieren Sie sie zuerst dort.",
      sso_last_password_keeper:
        "Das ist die letzte Person mit Passwort, während die Unternehmensanmeldung verlangt wird. Wählen Sie zuerst eine andere, unter Unternehmensanmeldung.",
    },
    renew: {
      title: "Erneut anmelden",
      working: "Wir öffnen die Anmeldung Ihrer Organisation…",
      done: "Sie sind angemeldet. Sie können diesen Tab schließen.",
    },
    session: {
      soon: "Ihre Anmeldung endet in 1 Minute. | Ihre Anmeldung endet in {minutes} Minuten.",
      stay: "Angemeldet bleiben",
      hide: "Ausblenden",
      over: "Ihre Anmeldung ist beendet. Was Sie tun, wird nicht mehr gespeichert.",
      again: "Erneut anmelden",
      title: "Erneut anmelden",
      kept: "Ihre Anmeldung ist beendet. Sie öffnet sich in einem neuen Tab; diese Seite bleibt, wie sie ist, und läuft danach weiter.",
      later: "Nicht jetzt",
      refusedTitle: "Die Anmeldung hat nicht funktioniert",
      refused:
        "Sie sind von der Anmeldung Ihrer Organisation zurück, und sie wird weiterhin verlangt. Versuchen Sie es erneut oder geben Sie Ihrem Administrator diesen Code: sso_required.",
      signOut: "Abmelden",
    },
  },
  publicForm: {
    addressUnreachable:
      "An diese Adresse können wir nicht schreiben. Ist sie richtig geschrieben?",
    checkFailed:
      "Die Prüfung gegen Bots ist fehlgeschlagen. Laden Sie die Seite neu und versuchen Sie es erneut.",
    tooManyAddresses:
      "Zu viele Anfragen aus Ihrem Netzwerk. Versuchen Sie es in {minutes} Minuten erneut.",
    signUpPaused:
      "Die Registrierung ist vorübergehend pausiert. Versuchen Sie es später erneut.",
    emailRequired: "Geben Sie Ihre E-Mail-Adresse ein.",
  },
  signUp: {
    title: "Registrieren",
    subtitle: "Erstellen Sie Ihr Konto",
    magicLinkSubtitle: "Geben Sie Ihre Daten ein, um loszulegen",
    nameLabel: "Name",
    nameRequired: "Name ist erforderlich",
    emailLabel: "E-Mail-Adresse",
    emailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein",
    continueButton: "Fortfahren",
    haveAccount: "Sie haben bereits ein Konto?",
    signInLink: "Anmelden",
    disabled: "Die Registrierung ist deaktiviert",
    checkEmail: "Überprüfen Sie Ihre E-Mails",
    universalMessage:
      "Wir haben einen sicheren Link oder Code gesendet, falls diese E-Mail-Adresse mit einem Konto verknüpft ist.",
    emailSentTo: "Gesendet an:",
    nextSteps: "Nächste Schritte:",
    step1: "Überprüfen Sie Ihren E-Mail-Posteingang",
    step2: "Klicken Sie auf den sicheren Link, den wir Ihnen gesendet haben",
    step3:
      "Sie werden automatisch angemeldet und können Ihr Passwort festlegen",
    changeEmail: "Falsche E-Mail-Adresse eingegeben?",
    backToSignIn: "Zurück zur Anmeldung",
    secureExplainer:
      "Wir senden Ihnen einen sicheren Link zum Fortfahren. Kein Passwort erforderlich — mit dem Link können Sie Ihr Passwort festlegen, sobald Sie angemeldet sind.",
    spamHint:
      "Sie sehen die E-Mail nicht? Prüfen Sie bitte Ihren Spam- oder Junk-Ordner.",
    notifications: {
      validationError: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      error: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
    },
  },
  emailVerification: {
    loading: {
      title: "Ihre E-Mail-Adresse wird verifiziert...",
      subtitle: "Bitte warten Sie, während wir Ihre E-Mail-Adresse bestätigen.",
    },
    success: {
      title: "E-Mail-Adresse erfolgreich verifiziert!",
      subtitle:
        "Ihre E-Mail-Adresse wurde bestätigt. Sie haben nun vollen Zugriff auf Ihr Konto.",
      continueButton: "Weiter zum Dashboard",
      signInButton: "Anmelden",
    },
    error: {
      title: "Verifizierung fehlgeschlagen",
      noToken:
        "Kein Verifizierungs-Token angegeben. Bitte überprüfen Sie Ihren E-Mail-Link.",
      network:
        "Netzwerkfehler. Bitte überprüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
      resendHelpText: "Benötigen Sie einen neuen Verifizierungslink?",
      resendButton: "Verifizierungs-E-Mail erneut senden",
      resending: "Wird gesendet...",
      resendCooldown: "Erneut senden in {seconds}s",
      backToSignIn: "Zurück zur Anmeldung",
      contactSupport: "Support kontaktieren",
    },
    expired: {
      title: "Verifizierungslink abgelaufen",
      subtitle:
        "Dieser Verifizierungslink ist aus Sicherheitsgründen abgelaufen. Verifizierungslinks sind 24 Stunden gültig.",
      getNewLinkButton: "Neuen Verifizierungslink anfordern",
      backToSignIn: "Zurück zur Anmeldung",
    },
    toasts: {
      success: "E-Mail-Adresse erfolgreich verifiziert!",
      resendSuccess:
        "Verifizierungs-E-Mail gesendet! Bitte überprüfen Sie Ihren Posteingang.",
      networkError: "Netzwerkfehler. Bitte versuchen Sie es erneut.",
      resendFailed:
        "Die Verifizierungs-E-Mail konnte nicht erneut gesendet werden.",
    },
  },
  passwordReset: {
    title: "Passwort zurücksetzen",
    emailLabel: "E-Mail",
    newPasswordLabel: "Neues Passwort",
    resetButton: "Passwort zurücksetzen",
    sending: "Wird gesendet...",
    emailSent: "E-Mail zum Zurücksetzen des Passworts gesendet",
    emailSentDescription:
      "Bitte überprüfen Sie Ihre E-Mails auf Anweisungen zum Zurücksetzen des Passworts.",
    error: "E-Mail zum Zurücksetzen des Passworts konnte nicht gesendet werden",
    success: "Passwort erfolgreich zurückgesetzt",
    checkEmailTitle: "Überprüfen Sie Ihre E-Mails",
    checkEmailDescription:
      "Falls ein Konto für diese Adresse existiert, haben wir einen sicheren Link zum Zurücksetzen Ihres Passworts gesendet.",
    emailSentTo: "Gesendet an:",
    spamHint:
      "Sie sehen die E-Mail nicht? Prüfen Sie bitte Ihren Spam- oder Junk-Ordner.",
    closePageHint:
      "Öffnen Sie den Link, um ein neues Passwort festzulegen. Sie können diese Seite nun schließen.",
  },
  recovery: {
    title: "Legen Sie Ihr Passwort fest",
    activatingLink: "Wiederherstellungslink wird aktiviert...",
    pleaseSetPassword: "Bitte legen Sie Ihr Passwort fest",
    newPasswordLabel: "Neues Passwort",
    newPasswordPlaceholder: "Geben Sie Ihr neues Passwort ein",
    confirmPasswordLabel: "Passwort bestätigen",
    confirmPasswordPlaceholder: "Bestätigen Sie Ihr neues Passwort",
    setPasswordButton: "Passwort festlegen",
    settingPassword: "Passwort wird festgelegt...",
    mismatchedPasswords: "Passwörter stimmen nicht überein",
    passwordTooShort: "Das Passwort muss mindestens 8 Zeichen lang sein",
    passwordsDoNotMatch: "Die Passwörter stimmen nicht überein",
    invalidLink:
      "Ungültiger Wiederherstellungslink. Erforderliche Parameter fehlen (Flow oder Token).",
    invalidToken: "Der Wiederherstellungslink ist ungültig.",
    csrfTokenError:
      "CSRF-Token konnte nicht aus dem Einstellungs-Flow extrahiert werden",
    sessionExpired:
      "Sitzung abgelaufen. Bitte fordern Sie einen neuen Wiederherstellungslink an.",
    processingError:
      "Wiederherstellungslink konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut.",
    failedToSetPassword: "Passwort konnte nicht festgelegt werden",
    passwordSetSuccess:
      "Passwort erfolgreich festgelegt! Weiterleitung zur Anmeldung...",
    requestNewLink:
      "Bitte fordern Sie einen neuen Link zum Zurücksetzen des Passworts an.",
    linkExpired: "Dieser Link ist abgelaufen oder wurde bereits verwendet.",
    linkExpiredOnly: "Dieser Link ist abgelaufen.",
    linkAlreadyUsed: "Dieser Link wurde bereits verwendet.",
    cookiesBlocked:
      "Ihr Browser blockiert Cookies, die diese Seite zur Anmeldung benötigt. Erlauben Sie Cookies für diese Website und öffnen Sie den Link erneut.",
    requestNewLinkButton: "Neuen Link anfordern",
    diagnosticsTitle: "Technische Details",
    diagnosticsCopy: "Details kopieren",
    diagnosticsCopied: "Kopiert",
    continuePrompt:
      "Bestätigen Sie unten, um die Einrichtung Ihres Kontos abzuschließen.",
    continueBody:
      "Ihr Link ist bereit. Bestätigen Sie, um Ihr Konto zu öffnen.",
    continueButton: "Weiter",
    conflictTitle: "Sie sind bereits angemeldet",
    conflictSignedInAs: "Angemeldet als",
    conflictBody:
      "Wurde dieser Link an eine andere Adresse gesendet, melden Sie sich zuerst ab — sonst ändern Sie das Passwort des oben genannten Kontos.",
    conflictUseLink: "Abmelden und Link öffnen",
    conflictContinue: "Mit diesem Konto fortfahren",
    conflictSignOutFailed:
      "Wir konnten Sie nicht abmelden. Melden Sie sich über das Menü ab und öffnen Sie den Link erneut.",
  },
  securitySettings: {
    title: "Sicherheitseinstellungen",
    subtitle:
      "Verwalten Sie Ihre Kontosicherheit und Multi-Faktor-Authentifizierung",
    signedInAs: "Angemeldet als {email}",
    required: {
      title: "Fügen Sie einen zweiten Faktor hinzu, um fortzufahren",
      message:
        "Ihre Organisation verlangt ihn. Richten Sie unten eine Authenticator-App oder einen Sicherheitsschlüssel ein und fahren Sie dann fort.",
      goOn: "Weiter",
    },
    otherAccount: {
      title: "Die App verwendet ein anderes Konto",
      message:
        "Um die Sicherheitseinstellungen des in der App verwendeten Kontos zu ändern, melden Sie sich hier mit diesem Konto an. Das aktuelle Konto wird in diesem Browser abgemeldet.",
      switch: "Konto wechseln",
    },
  },
  loginSuccess: "Erfolgreich angemeldet",
  logoutSuccess: "Erfolgreich abgemeldet",
  success: "Erfolg",
};
