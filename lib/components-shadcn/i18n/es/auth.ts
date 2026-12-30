export default {
  error: "Error de autenticación",
  noAccess: {
    title: "Acceso requerido",
    subtitle: "Aún no tienes acceso a esta organización",
    message1: "Tu cuenta está autenticada, pero debes solicitar acceso a",
    message2: "para continuar.",
    message3:
      "Por favor, contacta a tu administrador para que te conceda acceso a esta organización.",
    signedInAs: "Conectado como",
    signOutButton: "Cerrar sesión",
    contactAdminButton: "Contactar al administrador",
    emailSubject: "Solicitud de acceso para {tenantName}",
    emailBody:
      "Hola,\n\nMe gustaría solicitar acceso a {tenantName}.\n\nMi correo electrónico: {userEmail}\n\nGracias.",
  },
  alreadySignedIn: {
    title: "Ya has iniciado sesión",
    subtitle: "Este navegador ya tiene una sesión activa.",
    signedInAs: "Sesión iniciada como",
    continueButton: "Continuar",
    switchButton: "Iniciar sesión con otra cuenta",
    switching: "Cerrando sesión...",
    toastTitle: "Ya has iniciado sesión",
    toastDescription: "Te llevamos de vuelta a donde lo dejaste.",
  },
  // Kratos redirects here (selfservice.flows.error.ui_url) when a flow
  // dies before it can render — expired, interrupted, or traits rejected.
  flowError: {
    title: "No se pudo completar el inicio de sesión",
    subtitle: "No se ha cambiado nada en tu cuenta.",
    generic:
      "El intento de inicio de sesión expiró o se interrumpió. Volver a empezar suele resolverlo.",
    reference: "Referencia",
    retry: "Volver al inicio de sesión",
  },
  // Where a social sign-in round-trip lands: the identity exists, the
  // tenant membership is being attached. See ADR 039 in the lms repo.
  socialCallback: {
    working: {
      title: "Finalizando el inicio de sesión",
      body: "Configurando tu cuenta…",
    },
    denied: {
      title: "Este espacio es solo por invitación",
      body: "Tu cuenta inició sesión, pero este espacio no acepta registros libres. Pide una invitación a un administrador.",
    },
    failed: {
      title: "No pudimos completar el inicio de sesión",
      body: "Tu cuenta se creó, pero no pudimos vincularla a este espacio. Inténtalo de nuevo en un momento.",
    },
    backToSignIn: "Volver al inicio de sesión",
  },
  welcome: {
    title: "Bienvenido a {name}",
    askInvite: "¿Eres nuevo? Pide una invitación a tu administrador.",
    poweredBy: "Con la tecnología de",
    privacy: "Privacidad",
    terms: "Términos",
    legal: "Aviso legal",
  },
  signIn: {
    title: "Iniciar sesión",
    subtitle: "Inicia sesión para acceder a tu cuenta",
    emailLabel: "Correo electrónico",
    passwordLabel: "Contraseña",
    loginButton: "Iniciar sesión",
    forgotPassword: "¿Olvidaste tu contraseña?",
    noAccount: "¿Aún no tienes una cuenta?",
    signUpLink: "Regístrate",
    // Social sign-in buttons are rendered from the Kratos login flow; the
    // provider name is substituted at runtime.
    continueWith: "Continuar con {provider}",
    orContinueWith: "o",
    // Replaces Kratos's own wording for message 1010016 — an email that
    // already belongs to a password account. Reassure, don't report.
    linkAccount:
      "Ya tienes una cuenta con {email}. Introduce tu contraseña una vez y conectaremos {provider} a ella: la próxima vez bastará con un clic.",
  },
  sso: {
    changeEmail: "Cambiar",
    continue: "Continuar",
    otherWay: "Iniciar sesión de otra manera",
    tooMany:
      "Demasiados intentos desde su red. Vuelva a intentarlo en un minuto.",
    unreachable:
      "No se puede acceder al inicio de sesión de su organización. Vuelva a intentarlo.",
    refusedTitle: "No hemos podido iniciar su sesión",
    reference: "Referencia para su administrador: {reference}",
    tryAgain: "Volver a intentarlo",
    refusals: {
      sso_start_again:
        "Este inicio de sesión tardó demasiado o empezó en otro navegador. Vuelva a intentarlo.",
      sso_no_email:
        "El inicio de sesión de su organización no envió ninguna dirección de correo. Su administrador puede corregirlo.",
      sso_domain_not_allowed:
        "Su dirección de correo está en un dominio que su organización no ha verificado aquí. Su administrador puede añadirlo.",
      sso_disabled_in_directory:
        "Su organización ha desactivado su cuenta. Consulte a su administrador.",
      sso_platform_account:
        "Su cuenta pertenece al equipo de la plataforma y no se puede usar así.",
      sso_other_person:
        "Esta dirección de correo pertenecía aquí a otra persona. Su administrador puede resolverlo en Inicio de sesión de empresa.",
      sso_refused_by_provider:
        "El inicio de sesión de su organización lo ha rechazado. Pida a su administrador acceso a esta aplicación.",
      sso_provider_down:
        "El inicio de sesión de su organización no responde. El problema está allí, no aquí. Vuelva a intentarlo en unos minutos.",
      sso_answer_refused:
        "No se pudo aceptar la respuesta del inicio de sesión de su organización. Su administrador puede revisar la conexión.",
      sso_required:
        "Su organización le pide que inicie sesión con su propia cuenta.",
      membership_inactive:
        "Un administrador retiró su acceso. Pídale que se lo devuelva.",
      other:
        "Algo ha fallado. Vuelva a intentarlo o consulte a su administrador.",
    },
    administrator: {
      sso_kept_out:
        "El directorio de su empresa ha desactivado a esta persona. Actívela primero allí.",
      sso_last_password_keeper:
        "Es la última persona que conserva una contraseña mientras el inicio de sesión de empresa es obligatorio. Elija antes a otra, en Inicio de sesión de empresa.",
    },
    renew: {
      title: "Vuelva a iniciar sesión",
      working: "Abrimos el inicio de sesión de su organización…",
      done: "Ha iniciado sesión. Puede cerrar esta pestaña.",
    },
    session: {
      soon: "Su sesión termina en 1 minuto. | Su sesión termina en {minutes} minutos.",
      stay: "Seguir conectado",
      hide: "Ocultar",
      over: "Su sesión ha terminado. Lo que haga ya no se guarda.",
      again: "Volver a iniciar sesión",
      title: "Vuelva a iniciar sesión",
      kept: "Su sesión ha terminado. Se abre en una pestaña nueva; esta página se queda como está y continúa después.",
      later: "Ahora no",
      refusedTitle: "El inicio de sesión no ha funcionado",
      refused:
        "Ha vuelto del inicio de sesión de su organización y se sigue pidiendo. Vuelva a intentarlo o dé este código a su administrador: sso_required.",
      signOut: "Cerrar sesión",
    },
  },
  publicForm: {
    addressUnreachable:
      "No podemos escribir a esta dirección. ¿Está bien escrita?",
    checkFailed:
      "La comprobación contra bots ha fallado. Recargue la página e inténtelo de nuevo.",
    tooManyAddresses:
      "Demasiadas solicitudes desde su red. Inténtelo de nuevo en {minutes} minutos.",
    signUpPaused:
      "El registro está en pausa por ahora. Inténtelo de nuevo más tarde.",
    emailRequired: "Introduzca su dirección de correo.",
  },
  signUp: {
    title: "Registro",
    subtitle: "Crea tu cuenta",
    magicLinkSubtitle: "Introduce tus datos para empezar",
    nameLabel: "Nombre",
    nameRequired: "El nombre es obligatorio",
    emailLabel: "Correo electrónico",
    emailInvalid: "Por favor, introduce un correo electrónico válido",
    continueButton: "Continuar",
    haveAccount: "¿Ya tienes una cuenta?",
    signInLink: "Inicia sesión",
    disabled: "El registro está desactivado",
    checkEmail: "Revisa tu correo electrónico",
    universalMessage:
      "Hemos enviado un enlace seguro o un código si este correo electrónico está asociado a una cuenta.",
    emailSentTo: "Enviado a:",
    nextSteps: "Qué hacer a continuación:",
    step1: "Revisa tu bandeja de entrada",
    step2: "Haz clic en el enlace seguro que te hemos enviado",
    step3: "Iniciarás sesión automáticamente y podrás establecer tu contraseña",
    changeEmail: "¿Introdujiste el correo electrónico incorrecto?",
    backToSignIn: "Volver al inicio de sesión",
    secureExplainer:
      "Te enviaremos un enlace seguro para continuar. No necesitas contraseña — el enlace te permite establecer tu contraseña una vez que hayas entrado.",
    spamHint:
      "¿No ves el correo? Revisa tu carpeta de spam o correo no deseado.",
    notifications: {
      validationError: "Por favor, verifica tus datos.",
      error: "Algo salió mal. Por favor, inténtalo de nuevo.",
    },
  },
  emailVerification: {
    loading: {
      title: "Verificando tu correo electrónico...",
      subtitle:
        "Por favor, espera mientras confirmamos tu dirección de correo electrónico.",
    },
    success: {
      title: "¡Correo electrónico verificado con éxito!",
      subtitle:
        "Tu dirección de correo electrónico ha sido confirmada. Ahora tienes acceso completo a tu cuenta.",
      continueButton: "Continuar al panel de control",
      signInButton: "Iniciar sesión",
    },
    error: {
      title: "La verificación ha fallado",
      noToken:
        "No se ha proporcionado ningún token de verificación. Por favor, verifica el enlace en tu correo electrónico.",
      network:
        "Error de red. Por favor, verifica tu conexión e inténtalo de nuevo.",
      resendHelpText: "¿Necesitas un nuevo enlace de verificación?",
      resendButton: "Reenviar el correo de verificación",
      resending: "Enviando...",
      resendCooldown: "Reenviar en {seconds}s",
      backToSignIn: "Volver al inicio de sesión",
      contactSupport: "Contactar al soporte",
    },
    expired: {
      title: "Enlace de verificación caducado",
      subtitle:
        "Este enlace de verificación ha caducado por motivos de seguridad. Los enlaces de verificación son válidos durante 24 horas.",
      getNewLinkButton: "Obtener un nuevo enlace de verificación",
      backToSignIn: "Volver al inicio de sesión",
    },
    toasts: {
      success: "¡Correo electrónico verificado con éxito!",
      resendSuccess:
        "¡Correo de verificación enviado! Por favor, revisa tu bandeja de entrada.",
      networkError: "Error de red. Por favor, inténtalo de nuevo.",
      resendFailed: "No se pudo reenviar el correo de verificación.",
    },
  },
  passwordReset: {
    title: "Restablecer la contraseña",
    emailLabel: "Correo electrónico",
    newPasswordLabel: "Nueva contraseña",
    resetButton: "Restablecer la contraseña",
    sending: "Enviando...",
    emailSent: "Correo de restablecimiento de contraseña enviado",
    emailSentDescription:
      "Por favor, revisa tu correo electrónico para las instrucciones de restablecimiento de contraseña.",
    error: "Error al enviar el correo de restablecimiento de contraseña",
    success: "Contraseña restablecida con éxito",
    checkEmailTitle: "Revisa tu correo electrónico",
    checkEmailDescription:
      "Si existe una cuenta para esta dirección, te hemos enviado un enlace seguro para restablecer tu contraseña.",
    emailSentTo: "Enviado a:",
    spamHint:
      "¿No ves el correo? Revisa tu carpeta de spam o correo no deseado.",
    closePageHint:
      "Abre el enlace para establecer una nueva contraseña. Ya puedes cerrar esta página.",
  },
  recovery: {
    title: "Establecer tu contraseña",
    activatingLink: "Activando el enlace de recuperación...",
    pleaseSetPassword: "Por favor, establece tu contraseña",
    newPasswordLabel: "Nueva contraseña",
    newPasswordPlaceholder: "Introduce tu nueva contraseña",
    confirmPasswordLabel: "Confirmar la contraseña",
    confirmPasswordPlaceholder: "Confirma tu nueva contraseña",
    setPasswordButton: "Establecer la contraseña",
    settingPassword: "Estableciendo la contraseña...",
    mismatchedPasswords: "Las contraseñas no coinciden",
    passwordTooShort: "La contraseña debe tener al menos 8 caracteres",
    passwordsDoNotMatch: "Las contraseñas no coinciden",
    invalidLink:
      "Enlace de recuperación inválido. Faltan parámetros requeridos (flujo o token).",
    invalidToken: "El enlace de recuperación es inválido.",
    csrfTokenError: "Error al extraer el token CSRF del flujo de parámetros",
    sessionExpired:
      "Sesión caducada. Por favor, solicita un nuevo enlace de recuperación.",
    processingError:
      "Error al procesar el enlace de recuperación. Por favor, inténtalo de nuevo.",
    failedToSetPassword: "Error al establecer la contraseña",
    passwordSetSuccess:
      "¡Contraseña establecida con éxito! Redirigiendo al inicio de sesión...",
    requestNewLink:
      "Por favor, solicita un nuevo enlace de restablecimiento de contraseña.",
    linkExpired: "Este enlace ha caducado o ya se ha utilizado.",
    linkExpiredOnly: "Este enlace ha caducado.",
    linkAlreadyUsed: "Este enlace ya se ha utilizado.",
    cookiesBlocked:
      "Tu navegador está bloqueando las cookies que esta página necesita para iniciar tu sesión. Permite las cookies para este sitio y vuelve a abrir el enlace.",
    requestNewLinkButton: "Solicitar un nuevo enlace",
    diagnosticsTitle: "Detalles técnicos",
    diagnosticsCopy: "Copiar detalles",
    diagnosticsCopied: "Copiado",
    continuePrompt: "Confirma a continuación para terminar de abrir tu cuenta.",
    continueBody: "Tu enlace está listo. Confirma para abrir tu cuenta.",
    continueButton: "Continuar",
    conflictTitle: "Ya has iniciado sesión",
    conflictSignedInAs: "Sesión iniciada como",
    conflictBody:
      "Si este enlace se envió a otra dirección, cierra sesión primero — de lo contrario cambiarías la contraseña de la cuenta anterior.",
    conflictUseLink: "Cerrar sesión y abrir el enlace",
    conflictContinue: "Continuar con esta cuenta",
    conflictSignOutFailed:
      "No hemos podido cerrar tu sesión. Ciérrala desde el menú y vuelve a abrir el enlace.",
  },
  securitySettings: {
    title: "Configuración de seguridad",
    subtitle:
      "Gestiona la seguridad de tu cuenta y la autenticación multifactor",
    signedInAs: "Sesión iniciada como {email}",
    required: {
      title: "Añade un segundo factor para continuar",
      message:
        "Tu organización lo exige. Configura abajo una aplicación de autenticación o una llave de seguridad y continúa.",
      goOn: "Continuar",
    },
    otherAccount: {
      title: "La aplicación usa otra cuenta",
      message:
        "Para cambiar la seguridad de la cuenta que usas en la aplicación, inicia sesión aquí con esa cuenta. Se cerrará la sesión de la cuenta actual en este navegador.",
      switch: "Cambiar de cuenta",
    },
  },
  loginSuccess: "Inicio de sesión exitoso",
  logoutSuccess: "Cierre de sesión exitoso",
  success: "Éxito",
};
