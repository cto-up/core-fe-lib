export default {
  error: "Erro de autenticação",
  noAccess: {
    title: "Acesso necessário",
    subtitle: "Ainda não tem acesso a esta organização",
    message1: "A sua conta está autenticada, mas precisa de pedir acesso a",
    message2: "para continuar.",
    message3:
      "Contacte o seu administrador para lhe conceder acesso a esta organização.",
    signedInAs: "Sessão iniciada como",
    signOutButton: "Terminar sessão",
    contactAdminButton: "Contactar o administrador",
    emailSubject: "Pedido de acesso para {tenantName}",
    emailBody:
      "Olá,\n\nGostaria de pedir acesso a {tenantName}.\n\nO meu email: {userEmail}\n\nObrigado.",
  },
  alreadySignedIn: {
    title: "Já tem sessão iniciada",
    subtitle: "Este navegador já tem uma sessão ativa.",
    signedInAs: "Sessão iniciada como",
    continueButton: "Continuar",
    switchButton: "Iniciar sessão com outra conta",
    switching: "A terminar sessão...",
    toastTitle: "Sessão já iniciada",
    toastDescription: "Levamo-lo de volta ao ponto onde ficou.",
  },
  // Kratos redirects here (selfservice.flows.error.ui_url) when a flow
  // dies before it can render — expired, interrupted, or traits rejected.
  flowError: {
    title: "Não foi possível concluir o início de sessão",
    subtitle: "Nada foi alterado na sua conta.",
    generic:
      "A tentativa de início de sessão expirou ou foi interrompida. Recomeçar costuma resolver.",
    reference: "Referência",
    retry: "Voltar ao início de sessão",
  },
  // Where a social sign-in round-trip lands: the identity exists, the
  // tenant membership is being attached. See ADR 039 in the lms repo.
  socialCallback: {
    working: {
      title: "A concluir a sessão",
      body: "A configurar a sua conta…",
    },
    denied: {
      title: "Este espaço é apenas por convite",
      body: "A sua conta iniciou sessão, mas este espaço não aceita registos livres. Peça um convite a um administrador.",
    },
    failed: {
      title: "Não foi possível concluir o início de sessão",
      body: "A sua conta foi criada, mas não conseguimos ligá-la a este espaço. Tente novamente dentro de momentos.",
    },
    backToSignIn: "Voltar ao início de sessão",
  },
  welcome: {
    title: "Bem-vindo a {name}",
    askInvite: "É novo aqui? Peça um convite ao seu administrador.",
    poweredBy: "Desenvolvido por",
    privacy: "Privacidade",
    terms: "Termos",
    legal: "Informação legal",
  },
  signIn: {
    title: "Iniciar sessão",
    subtitle: "Inicie sessão para aceder à sua conta",
    emailLabel: "Endereço de email",
    passwordLabel: "Palavra-passe",
    loginButton: "Entrar",
    forgotPassword: "Esqueceu-se da palavra-passe?",
    noAccount: "Ainda não tem uma conta?",
    signUpLink: "Registar-se",
    // Social sign-in buttons are rendered from the Kratos login flow; the
    // provider name is substituted at runtime.
    continueWith: "Continuar com {provider}",
    orContinueWith: "ou",
    // Replaces Kratos's own wording for message 1010016 — an email that
    // already belongs to a password account. Reassure, don't report.
    linkAccount:
      "Já tem uma conta com {email}. Introduza a sua palavra-passe uma vez e ligaremos o {provider} — da próxima vez basta um clique.",
  },
  sso: {
    changeEmail: "Alterar",
    continue: "Continuar",
    otherWay: "Iniciar sessão de outra forma",
    tooMany:
      "Demasiadas tentativas a partir da sua rede. Tente de novo dentro de um minuto.",
    unreachable:
      "Não foi possível contactar o início de sessão da sua organização. Tente de novo.",
    refusedTitle: "Não foi possível iniciar a sua sessão",
    reference: "Referência para o seu administrador: {reference}",
    tryAgain: "Tentar de novo",
    refusals: {
      sso_start_again:
        "Este início de sessão demorou demasiado ou começou noutro navegador. Tente de novo.",
      sso_no_email:
        "O início de sessão da sua organização não enviou nenhum endereço de email. O seu administrador pode corrigi-lo.",
      sso_domain_not_allowed:
        "O seu endereço de email está num domínio que a sua organização não verificou aqui. O seu administrador pode adicioná-lo.",
      sso_disabled_in_directory:
        "A sua organização desativou a sua conta. Fale com o seu administrador.",
      sso_platform_account:
        "A sua conta pertence à equipa da plataforma e não pode ser usada assim.",
      sso_other_person:
        "Este endereço de email pertencia aqui a outra pessoa. O seu administrador pode resolver em Início de sessão da empresa.",
      sso_refused_by_provider:
        "O início de sessão da sua organização recusou. Peça ao seu administrador acesso a esta aplicação.",
      sso_provider_down:
        "O início de sessão da sua organização não responde. O problema está lá, não aqui. Tente de novo dentro de alguns minutos.",
      sso_answer_refused:
        "A resposta do início de sessão da sua organização não pôde ser aceite. O seu administrador pode verificar a ligação.",
      sso_required:
        "A sua organização pede que inicie sessão com a conta dela.",
      membership_inactive:
        "Um administrador retirou o seu acesso. Peça-lhe que o devolva.",
      other: "Algo correu mal. Tente de novo ou fale com o seu administrador.",
    },
    administrator: {
      sso_kept_out:
        "O diretório da sua empresa desativou esta pessoa. Ative-a primeiro lá.",
      sso_last_password_keeper:
        "É a última pessoa que mantém uma palavra-passe enquanto o início de sessão da empresa é obrigatório. Escolha primeiro outra, em Início de sessão da empresa.",
    },
    renew: {
      title: "Inicie sessão de novo",
      working: "A abrir o início de sessão da sua organização…",
      done: "Sessão iniciada. Pode fechar este separador.",
    },
    session: {
      soon: "A sua sessão termina dentro de 1 minuto. | A sua sessão termina dentro de {minutes} minutos.",
      stay: "Continuar com sessão iniciada",
      hide: "Ocultar",
      over: "A sua sessão terminou. O que fizer já não é guardado.",
      again: "Iniciar sessão de novo",
      title: "Inicie sessão de novo",
      kept: "A sua sessão terminou. O início de sessão abre num novo separador; esta página fica como está e continua depois.",
      later: "Agora não",
      refusedTitle: "O início de sessão não funcionou",
      refused:
        "Voltou do início de sessão da sua organização, e este continua a ser pedido. Tente de novo ou dê este código ao seu administrador: sso_required.",
      signOut: "Terminar sessão",
    },
  },
  publicForm: {
    addressUnreachable:
      "Não podemos escrever para este endereço. Está escrito corretamente?",
    checkFailed:
      "A verificação contra robôs falhou. Recarregue a página e tente novamente.",
    tooManyAddresses:
      "Demasiados pedidos da sua rede. Tente novamente dentro de {minutes} minutos.",
    signUpPaused:
      "O registo está em pausa por agora. Tente novamente mais tarde.",
    emailRequired: "Introduza o seu endereço de email.",
  },
  signUp: {
    title: "Registar-se",
    subtitle: "Crie a sua conta",
    magicLinkSubtitle: "Introduza os seus dados para começar",
    nameLabel: "Nome",
    nameRequired: "O nome é obrigatório",
    emailLabel: "Endereço de email",
    emailInvalid: "Introduza um email válido",
    continueButton: "Continuar",
    haveAccount: "Já tem uma conta?",
    signInLink: "Iniciar sessão",
    disabled: "O registo está desativado",
    checkEmail: "Verifique o seu email",
    universalMessage:
      "Enviámos uma ligação ou código seguro se este email estiver associado a uma conta.",
    emailSentTo: "Enviado para:",
    nextSteps: "O que fazer a seguir:",
    step1: "Verifique a caixa de entrada do seu email",
    step2: "Clique na ligação segura que lhe enviámos",
    step3:
      "A sessão será iniciada automaticamente e poderá definir a sua palavra-passe",
    changeEmail: "Introduziu o email errado?",
    backToSignIn: "Voltar ao início de sessão",
    secureExplainer:
      "Enviaremos uma ligação segura para continuar. Não é necessária palavra-passe — a ligação permite-lhe definir a sua palavra-passe assim que entrar.",
    spamHint:
      "Não vê o e-mail? Verifique a sua pasta de spam ou lixo eletrónico.",
    notifications: {
      validationError: "Introduza um endereço de email válido.",
      error: "Algo correu mal. Tente novamente.",
    },
  },
  emailVerification: {
    loading: {
      title: "A verificar o seu email...",
      subtitle: "Aguarde enquanto confirmamos o seu endereço de email.",
    },
    success: {
      title: "Email verificado com sucesso!",
      subtitle:
        "O seu endereço de email foi confirmado. Tem agora acesso total à sua conta.",
      continueButton: "Continuar para o painel",
      signInButton: "Iniciar sessão",
    },
    error: {
      title: "Falha na verificação",
      noToken:
        "Não foi fornecido nenhum token de verificação. Verifique a ligação do seu email.",
      network: "Erro de rede. Verifique a sua ligação e tente novamente.",
      resendHelpText: "Precisa de uma nova ligação de verificação?",
      resendButton: "Reenviar email de verificação",
      resending: "A enviar...",
      resendCooldown: "Reenviar em {seconds}s",
      backToSignIn: "Voltar ao início de sessão",
      contactSupport: "Contactar o suporte",
    },
    expired: {
      title: "Ligação de verificação expirada",
      subtitle:
        "Esta ligação de verificação expirou por motivos de segurança. As ligações de verificação são válidas durante 24 horas.",
      getNewLinkButton: "Obter nova ligação de verificação",
      backToSignIn: "Voltar ao início de sessão",
    },
    toasts: {
      success: "Email verificado com sucesso!",
      resendSuccess:
        "Email de verificação enviado! Verifique a sua caixa de entrada.",
      networkError: "Erro de rede. Tente novamente.",
      resendFailed: "Não foi possível reenviar o e-mail de verificação.",
    },
  },
  passwordReset: {
    title: "Repor palavra-passe",
    emailLabel: "Email",
    newPasswordLabel: "Nova palavra-passe",
    resetButton: "Repor palavra-passe",
    sending: "A enviar...",
    emailSent: "Email de reposição de palavra-passe enviado",
    emailSentDescription:
      "Verifique o seu email para obter instruções de reposição da palavra-passe.",
    error: "Falha ao enviar o email de reposição da palavra-passe",
    success: "Palavra-passe reposta com sucesso",
    checkEmailTitle: "Verifique o seu email",
    checkEmailDescription:
      "Se existir uma conta para este endereço, enviámos uma ligação segura para repor a sua palavra-passe.",
    emailSentTo: "Enviado para:",
    spamHint:
      "Não vê o e-mail? Verifique a sua pasta de spam ou lixo eletrónico.",
    closePageHint:
      "Abra a ligação para definir uma nova palavra-passe. Pode agora fechar esta página.",
  },
  recovery: {
    title: "Defina a sua palavra-passe",
    activatingLink: "A ativar a ligação de recuperação...",
    pleaseSetPassword: "Defina a sua palavra-passe",
    newPasswordLabel: "Nova palavra-passe",
    newPasswordPlaceholder: "Introduza a sua nova palavra-passe",
    confirmPasswordLabel: "Confirmar palavra-passe",
    confirmPasswordPlaceholder: "Confirme a sua nova palavra-passe",
    setPasswordButton: "Definir palavra-passe",
    settingPassword: "A definir a palavra-passe...",
    mismatchedPasswords: "Palavras-passe não coincidentes",
    passwordTooShort: "A palavra-passe deve ter pelo menos 8 caracteres",
    passwordsDoNotMatch: "As palavras-passe não coincidem",
    invalidLink:
      "Ligação de recuperação inválida. Faltam parâmetros obrigatórios (flow ou token).",
    invalidToken: "A ligação de recuperação é inválida.",
    csrfTokenError: "Falha ao extrair o token CSRF do fluxo de definições",
    sessionExpired: "A sessão expirou. Peça uma nova ligação de recuperação.",
    processingError:
      "Falha ao processar a ligação de recuperação. Tente novamente.",
    failedToSetPassword: "Falha ao definir a palavra-passe",
    passwordSetSuccess:
      "Palavra-passe definida com sucesso! A redirecionar para o início de sessão...",
    requestNewLink: "Peça uma nova ligação de reposição de palavra-passe.",
    linkExpired: "Esta ligação expirou ou já foi utilizada.",
    linkExpiredOnly: "Esta ligação expirou.",
    linkAlreadyUsed: "Esta ligação já foi utilizada.",
    cookiesBlocked:
      "O seu navegador está a bloquear os cookies de que esta página precisa para iniciar a sessão. Permita os cookies para este site e abra novamente a ligação.",
    requestNewLinkButton: "Pedir uma nova ligação",
    diagnosticsTitle: "Detalhes técnicos",
    diagnosticsCopy: "Copiar detalhes",
    diagnosticsCopied: "Copiado",
    continuePrompt: "Confirme abaixo para concluir a abertura da sua conta.",
    continueBody: "O seu link está pronto. Confirme para abrir a sua conta.",
    continueButton: "Continuar",
    conflictTitle: "Já tem sessão iniciada",
    conflictSignedInAs: "Sessão iniciada como",
    conflictBody:
      "Se esta ligação foi enviada para outro endereço, termine a sessão primeiro — caso contrário estaria a alterar a palavra-passe da conta acima.",
    conflictUseLink: "Terminar sessão e abrir a ligação",
    conflictContinue: "Continuar com esta conta",
    conflictSignOutFailed:
      "Não foi possível terminar a sua sessão. Termine-a a partir do menu e volte a abrir a ligação.",
  },
  securitySettings: {
    title: "Definições de segurança",
    subtitle:
      "Faça a gestão da segurança da sua conta e da autenticação multifator",
    signedInAs: "Sessão iniciada como {email}",
    required: {
      title: "Adicione um segundo fator para continuar",
      message:
        "A sua organização exige-o. Configure abaixo uma aplicação de autenticação ou uma chave de segurança e depois continue.",
      goOn: "Continuar",
    },
    otherAccount: {
      title: "A aplicação utiliza outra conta",
      message:
        "Para alterar a segurança da conta que utiliza na aplicação, inicie sessão aqui com essa conta. A sessão da conta atual será terminada neste navegador.",
      switch: "Mudar de conta",
    },
  },
  loginSuccess: "Sessão iniciada com sucesso",
  logoutSuccess: "Sessão terminada com sucesso",
  success: "Sucesso",
};
