export default {
  error: "Errore di autenticazione",
  noAccess: {
    title: "Accesso richiesto",
    subtitle: "Non hai ancora accesso a questa organizzazione",
    message1: "Il tuo account è autenticato, ma devi richiedere l'accesso a",
    message2: "per continuare.",
    message3:
      "Contatta il tuo amministratore per ottenere l'accesso a questa organizzazione.",
    signedInAs: "Connesso come",
    signOutButton: "Disconnetti",
    contactAdminButton: "Contatta l'amministratore",
    emailSubject: "Richiesta di accesso per {tenantName}",
    emailBody:
      "Salve,\n\nVorrei richiedere l'accesso a {tenantName}.\n\nLa mia email: {userEmail}\n\nGrazie.",
  },
  alreadySignedIn: {
    title: "Hai già effettuato l'accesso",
    subtitle: "Questo browser ha già una sessione attiva.",
    signedInAs: "Accesso effettuato come",
    continueButton: "Continua",
    switchButton: "Accedi con un altro account",
    switching: "Disconnessione...",
    toastTitle: "Accesso già effettuato",
    toastDescription: "Ti riportiamo dove eri rimasto.",
  },
  // Kratos redirects here (selfservice.flows.error.ui_url) when a flow
  // dies before it can render — expired, interrupted, or traits rejected.
  flowError: {
    title: "Non è stato possibile completare l'accesso",
    subtitle: "Non è stato modificato nulla nel tuo account.",
    generic:
      "Il tentativo di accesso è scaduto o è stato interrotto. Ricominciare di solito risolve.",
    reference: "Riferimento",
    retry: "Torna all'accesso",
  },
  // Where a social sign-in round-trip lands: the identity exists, the
  // tenant membership is being attached. See ADR 039 in the lms repo.
  socialCallback: {
    working: {
      title: "Completamento dell'accesso",
      body: "Configurazione del tuo account…",
    },
    denied: {
      title: "Questo spazio è solo su invito",
      body: "Il tuo account ha effettuato l'accesso, ma questo spazio non accetta iscrizioni libere. Chiedi un invito a un amministratore.",
    },
    failed: {
      title: "Non siamo riusciti a completare l'accesso",
      body: "Il tuo account è stato creato, ma non siamo riusciti a collegarlo a questo spazio. Riprova tra poco.",
    },
    backToSignIn: "Torna all'accesso",
  },
  welcome: {
    title: "Benvenuto in {name}",
    askInvite: "Sei nuovo? Chiedi un invito al tuo amministratore.",
    poweredBy: "Realizzato con",
    privacy: "Privacy",
    terms: "Termini",
    legal: "Note legali",
  },
  signIn: {
    title: "Accesso",
    subtitle: "Accedi per accedere al tuo account",
    emailLabel: "Indirizzo email",
    passwordLabel: "Password",
    loginButton: "Accedi",
    forgotPassword: "Password dimenticata?",
    noAccount: "Non hai ancora un account?",
    signUpLink: "Registrati",
    // Social sign-in buttons are rendered from the Kratos login flow; the
    // provider name is substituted at runtime.
    continueWith: "Continua con {provider}",
    orContinueWith: "oppure",
    // Replaces Kratos's own wording for message 1010016 — an email that
    // already belongs to a password account. Reassure, don't report.
    linkAccount:
      "Hai già un account con {email}. Inserisci la password una volta e collegheremo {provider} — la prossima volta basterà un clic.",
  },
  sso: {
    changeEmail: "Modifica",
    continue: "Continua",
    otherWay: "Accedi in un altro modo",
    tooMany: "Troppi tentativi dalla sua rete. Riprovi tra un minuto.",
    unreachable:
      "L'accesso della sua organizzazione non è raggiungibile. Riprovi.",
    refusedTitle: "Non è stato possibile accedere",
    reference: "Riferimento per il suo amministratore: {reference}",
    tryAgain: "Riprova",
    refusals: {
      sso_start_again:
        "Questo accesso ha richiesto troppo tempo o è iniziato in un altro browser. Riprovi.",
      sso_no_email:
        "L'accesso della sua organizzazione non ha inviato un indirizzo email. Il suo amministratore può correggerlo.",
      sso_domain_not_allowed:
        "Il suo indirizzo email è su un dominio che la sua organizzazione non ha verificato qui. Il suo amministratore può aggiungerlo.",
      sso_disabled_in_directory:
        "La sua organizzazione ha disattivato il suo account. Si rivolga al suo amministratore.",
      sso_platform_account:
        "Il suo account appartiene al team della piattaforma e non può essere usato così.",
      sso_other_person:
        "Questo indirizzo email apparteneva qui a un'altra persona. Il suo amministratore può risolvere in Accesso aziendale.",
      sso_refused_by_provider:
        "L'accesso della sua organizzazione ha rifiutato. Chieda al suo amministratore l'accesso a questa app.",
      sso_provider_down:
        "L'accesso della sua organizzazione non risponde. Il problema è lì, non qui. Riprovi tra qualche minuto.",
      sso_answer_refused:
        "La risposta dell'accesso della sua organizzazione non è stata accettata. Il suo amministratore può controllare la connessione.",
      sso_required:
        "La sua organizzazione le chiede di accedere con il proprio account aziendale.",
      membership_inactive:
        "Un amministratore ha rimosso il suo accesso. Gli chieda di ridarglielo.",
      other:
        "Qualcosa è andato storto. Riprovi o si rivolga al suo amministratore.",
    },
    administrator: {
      sso_kept_out:
        "La directory della sua azienda ha disattivato questa persona. La riattivi prima lì.",
      sso_last_password_keeper:
        "È l'ultima persona che conserva una password mentre l'accesso aziendale è obbligatorio. Ne scelga prima un'altra, in Accesso aziendale.",
    },
    renew: {
      title: "Acceda di nuovo",
      working: "Apriamo l'accesso della sua organizzazione…",
      done: "Accesso effettuato. Può chiudere questa scheda.",
    },
    session: {
      soon: "La sua sessione termina tra 1 minuto. | La sua sessione termina tra {minutes} minuti.",
      stay: "Resta connesso",
      hide: "Nascondi",
      over: "La sua sessione è terminata. Ciò che fa non viene più salvato.",
      again: "Accedi di nuovo",
      title: "Acceda di nuovo",
      kept: "La sua sessione è terminata. L'accesso si apre in una nuova scheda; questa pagina resta com'è e poi prosegue.",
      later: "Non ora",
      refusedTitle: "L'accesso non ha funzionato",
      refused:
        "È tornato dall'accesso della sua organizzazione, e viene ancora richiesto. Riprovi o dia questo codice al suo amministratore: sso_required.",
      signOut: "Esci",
    },
  },
  publicForm: {
    addressUnreachable:
      "Non possiamo scrivere a questo indirizzo. È scritto correttamente?",
    checkFailed:
      "La verifica contro i bot non è riuscita. Ricarica la pagina e riprova.",
    tooManyAddresses:
      "Troppe richieste dalla tua rete. Riprova tra {minutes} minuti.",
    signUpPaused: "La registrazione è sospesa per ora. Riprova più tardi.",
    emailRequired: "Inserisci il tuo indirizzo email.",
  },
  signUp: {
    title: "Registrazione",
    subtitle: "Crea il tuo account",
    magicLinkSubtitle: "Inserisci i tuoi dati per iniziare",
    nameLabel: "Nome",
    nameRequired: "Il nome è obbligatorio",
    emailLabel: "Indirizzo email",
    emailInvalid: "Inserisci un indirizzo email valido",
    continueButton: "Continua",
    haveAccount: "Hai già un account?",
    signInLink: "Accedi",
    disabled: "La registrazione è disattivata",
    checkEmail: "Controlla la tua email",
    universalMessage:
      "Abbiamo inviato un link o un codice sicuro se questa email è associata a un account.",
    emailSentTo: "Inviato a:",
    nextSteps: "Cosa fare adesso:",
    step1: "Controlla la tua casella di posta",
    step2: "Fai clic sul link sicuro che ti abbiamo inviato",
    step3: "Verrai connesso automaticamente e potrai impostare la tua password",
    changeEmail: "Hai inserito l'email sbagliata?",
    backToSignIn: "Torna all'accesso",
    secureExplainer:
      "Ti invieremo un link sicuro per continuare. Nessuna password necessaria: il link ti permette di impostare la tua password una volta effettuato l'accesso.",
    spamHint:
      "Non vedi l'email? Controlla la cartella spam o posta indesiderata.",
    notifications: {
      validationError: "Verifica i tuoi dati.",
      error: "Si è verificato un errore. Riprova.",
    },
  },
  emailVerification: {
    loading: {
      title: "Verifica della tua email in corso...",
      subtitle: "Attendi mentre confermiamo il tuo indirizzo email.",
    },
    success: {
      title: "Email verificata con successo!",
      subtitle:
        "Il tuo indirizzo email è stato confermato. Ora hai accesso completo al tuo account.",
      continueButton: "Continua alla dashboard",
      signInButton: "Accedi",
    },
    error: {
      title: "Verifica non riuscita",
      noToken:
        "Nessun token di verifica fornito. Verifica il link nella tua email.",
      network: "Errore di rete. Verifica la tua connessione e riprova.",
      resendHelpText: "Hai bisogno di un nuovo link di verifica?",
      resendButton: "Invia di nuovo l'email di verifica",
      resending: "Invio in corso...",
      resendCooldown: "Invia di nuovo tra {seconds}s",
      backToSignIn: "Torna all'accesso",
      contactSupport: "Contatta il supporto",
    },
    expired: {
      title: "Link di verifica scaduto",
      subtitle:
        "Questo link di verifica è scaduto per motivi di sicurezza. I link di verifica sono validi per 24 ore.",
      getNewLinkButton: "Ottieni un nuovo link di verifica",
      backToSignIn: "Torna all'accesso",
    },
    toasts: {
      success: "Email verificata con successo!",
      resendSuccess:
        "Email di verifica inviata! Controlla la tua casella di posta.",
      networkError: "Errore di rete. Riprova.",
      resendFailed: "Impossibile inviare di nuovo l'e-mail di verifica.",
    },
  },
  passwordReset: {
    title: "Reimposta la password",
    emailLabel: "Email",
    newPasswordLabel: "Nuova password",
    resetButton: "Reimposta la password",
    sending: "Invio in corso...",
    emailSent: "Email di reimpostazione della password inviata",
    emailSentDescription:
      "Controlla la tua email per le istruzioni di reimpostazione della password.",
    error: "Invio dell'email di reimpostazione della password non riuscito",
    success: "Password reimpostata con successo",
    checkEmailTitle: "Controlla la tua email",
    checkEmailDescription:
      "Se esiste un account per questo indirizzo, ti abbiamo inviato un link sicuro per reimpostare la password.",
    emailSentTo: "Inviato a:",
    spamHint:
      "Non vedi l'email? Controlla la cartella spam o posta indesiderata.",
    closePageHint:
      "Apri il link per impostare una nuova password. Ora puoi chiudere questa pagina.",
  },
  recovery: {
    title: "Imposta la tua password",
    activatingLink: "Attivazione del link di recupero in corso...",
    pleaseSetPassword: "Imposta la tua password",
    newPasswordLabel: "Nuova password",
    newPasswordPlaceholder: "Inserisci la tua nuova password",
    confirmPasswordLabel: "Conferma la password",
    confirmPasswordPlaceholder: "Conferma la tua nuova password",
    setPasswordButton: "Imposta la password",
    settingPassword: "Impostazione della password in corso...",
    mismatchedPasswords: "Le password non corrispondono",
    passwordTooShort: "La password deve contenere almeno 8 caratteri",
    passwordsDoNotMatch: "Le password non corrispondono",
    invalidLink:
      "Link di recupero non valido. Parametri richiesti mancanti (flusso o token).",
    invalidToken: "Il link di recupero non è valido.",
    csrfTokenError:
      "Estrazione del token CSRF dal flusso di parametri non riuscita",
    sessionExpired: "Sessione scaduta. Richiedi un nuovo link di recupero.",
    processingError: "Elaborazione del link di recupero non riuscita. Riprova.",
    failedToSetPassword: "Impostazione della password non riuscita",
    passwordSetSuccess:
      "Password impostata con successo! Reindirizzamento all'accesso...",
    requestNewLink: "Richiedi un nuovo link di reimpostazione della password.",
    linkExpired: "Questo link è scaduto o è già stato utilizzato.",
    linkExpiredOnly: "Questo link è scaduto.",
    linkAlreadyUsed: "Questo link è già stato utilizzato.",
    cookiesBlocked:
      "Il tuo browser sta bloccando i cookie necessari a questa pagina per effettuare l'accesso. Consenti i cookie per questo sito e riapri il link.",
    requestNewLinkButton: "Richiedi un nuovo link",
    diagnosticsTitle: "Dettagli tecnici",
    diagnosticsCopy: "Copia dettagli",
    diagnosticsCopied: "Copiato",
    continuePrompt:
      "Conferma qui sotto per completare l'apertura del tuo account.",
    continueBody: "Il tuo link è pronto. Conferma per aprire il tuo account.",
    continueButton: "Continua",
    conflictTitle: "Hai già effettuato l'accesso",
    conflictSignedInAs: "Accesso effettuato come",
    conflictBody:
      "Se questo link è stato inviato a un altro indirizzo, esci prima — altrimenti cambieresti la password dell'account qui sopra.",
    conflictUseLink: "Esci e apri il link",
    conflictContinue: "Continua con questo account",
    conflictSignOutFailed:
      "Non siamo riusciti a disconnetterti. Esci dal menu, poi riapri il link.",
  },
  securitySettings: {
    title: "Impostazioni di sicurezza",
    subtitle:
      "Gestisci la sicurezza del tuo account e l'autenticazione a più fattori",
    signedInAs: "Accesso effettuato come {email}",
    required: {
      title: "Aggiungi un secondo fattore per continuare",
      message:
        "La tua organizzazione lo richiede. Configura qui sotto un'app di autenticazione o una chiave di sicurezza, poi continua.",
      goOn: "Continua",
    },
    otherAccount: {
      title: "L'app usa un altro account",
      message:
        "Per modificare la sicurezza dell'account che usi nell'app, accedi qui con quell'account. L'account attuale verrà disconnesso da questo browser.",
      switch: "Cambia account",
    },
  },
  loginSuccess: "Accesso riuscito",
  logoutSuccess: "Disconnessione riuscita",
  success: "Successo",
};
