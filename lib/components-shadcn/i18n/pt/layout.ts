export default {
  menu: {
    close: "Fechar",
    install: "Instalar aplicação",
    referenceData: "Dados de referência",
    // The Settings sub-group of platform-level pages (seed data, tool
    // catalog). Not "Administration": that is the section at the bottom.
    platform: "Plataforma",
    administration: "Administração",
    management: "Gestão",
  },
  sidebar: {
    toggle: "Alternar barra lateral",
    closeMobile: "Fechar menu",
  },
  header: {
    language: "Idioma",
    menu: "Menu",
    home: "Início",
    login: "Entrar",
    theme: "Tema",
    themeOptions: {
      light: "Claro",
      dark: "Escuro",
      system: "Sistema",
    },
  },
  userPanel: {
    roles: "Função(ões)",
    signout: "Terminar sessão",
    profile: "Perfil",
  },
  navigation: {
    // Shared section: several modules contribute items to it via
    // `sectionId: "settings"`, so the label is owned here rather than by
    // whichever module happens to be registered first.
    settings: {
      title: "Definições",
      caption: "Credenciais, registo de auditoria e dados de referência",
    },
    moduleAdministration: {
      title: "Administração de módulos",
      caption: "Administração de módulos",
    },
    admin: {
      title: "Administração",
      caption: "Gestão de organizações e utilizadores",
      users: {
        title: "Utilizadores",
        caption: "Gerir utilizadores",
      },
      customize: {
        title: "Personalize o seu espaço",
        caption: "Tema, etc.",
      },
      tenantConfig: {
        title: "Configuração da organização",
        caption: "Pares chave-valor da sua organização",
      },
      clientApps: {
        title: "Aplicações cliente",
        caption: "Gerir tokens de aplicação",
      },
      auditLog: {
        title: "Registo de auditoria",
        caption: "Quem fez o quê, e como",
      },
      organizationEmail: {
        title: "E-mail da organização",
        caption: "O endereço de onde saem os seus e-mails",
      },
      sso: {
        title: "Início de sessão da empresa",
        caption: "As contas de empresa da sua equipa",
      },
      mailSender: {
        title: "Remetente de e-mail",
        caption: "Devoluções e denúncias de spam",
      },
      emailActivity: {
        title: "Atividade de e-mail",
        caption: "A quem se escreveu e se foi enviado",
      },
    },
    superAdmin: {
      title: "Administração global",
      caption: "Organizações e configuração",
      globalConfig: {
        title: "Configuração global",
        caption: "Gerir definições globais",
      },
      tenants: {
        title: "Organizações",
        caption: "Gerir organizações",
      },
    },
    account: {
      title: "Eu",
      caption: "Perfil",
    },
    organizations: {
      title: "Organizações",
      caption: "Organizações às quais pertence",
    },
    security: {
      title: "Segurança",
      caption: "Autenticação multifator",
    },
    seed: {
      title: "Inicializar dados",
      caption: "Inicializar dados de referência e de exemplo",
      reference: {
        title: "Dados de referência",
        caption:
          "Inicializar setores de atividade, competências e outros dados de referência",
        action: "Semear dados de referência",
        success: "Dados de referência inicializados com sucesso",
        error: "Falha ao inicializar os dados de referência",
      },
      sample: {
        title: "Dados de exemplo",
        caption: "Inicializar empresas de exemplo e dados relacionados",
        action: "Semear dados de exemplo",
        success: "Dados de exemplo inicializados com sucesso",
        error: "Falha ao inicializar os dados de exemplo",
      },
    },
  },
  backoffice: "Administração global",
  version: "Versão",
  opensInNewTab: "(abre em um novo separador)",
};
