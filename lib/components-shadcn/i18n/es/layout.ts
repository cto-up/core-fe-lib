export default {
  menu: {
    close: "Cerrar",
    install: "Instalar la aplicación",
    referenceData: "Datos de referencia",
    // The Settings sub-group of platform-level pages (seed data, tool
    // catalog). Not "Administration": that is the section at the bottom.
    platform: "Plataforma",
    administration: "Administración",
    management: "Gestión",
  },
  sidebar: {
    toggle: "Plegar/desplegar la barra lateral",
    closeMobile: "Cerrar el menú",
  },
  header: {
    language: "Idioma",
    menu: "Menú",
    home: "Inicio",
    login: "Iniciar sesión",
    theme: "Tema",
    themeOptions: {
      light: "Claro",
      dark: "Oscuro",
      system: "Sistema",
    },
  },
  userPanel: {
    roles: "Rol(es)",
    signout: "Cerrar sesión",
    profile: "Perfil",
  },
  navigation: {
    // Shared section: several modules contribute items to it via
    // `sectionId: "settings"`, so the label is owned here rather than by
    // whichever module happens to be registered first.
    settings: {
      title: "Ajustes",
      caption: "Credenciales, registro de auditoría y datos de referencia",
    },
    moduleAdministration: {
      title: "Administración de los módulos",
      caption: "Administración de los módulos",
    },
    admin: {
      title: "Administración",
      caption: "Gestión de organizaciones y usuarios",
      users: {
        title: "Usuarios",
        caption: "Gestionar los usuarios",
      },
      customize: {
        title: "Personalizar tu espacio",
        caption: "Tema, etc.",
      },
      tenantConfig: {
        title: "Configuración de la organización",
        caption: "Las claves valores de tu organización",
      },
      clientApps: {
        title: "Aplicaciones cliente",
        caption: "Gestionar los tokens de aplicación",
      },
      auditLog: {
        title: "Registro de auditoría",
        caption: "Quién hizo qué, y cómo",
      },
      organizationEmail: {
        title: "Correo de la organización",
        caption: "La dirección desde la que salen sus correos",
      },
      sso: {
        title: "Inicio de sesión de empresa",
        caption: "Las cuentas de empresa de su equipo",
      },
      mailSender: {
        title: "Remitente de correo",
        caption: "Rebotes y denuncias de spam",
      },
      emailActivity: {
        title: "Actividad de correo",
        caption: "A quién se escribió y si se envió",
      },
    },
    superAdmin: {
      title: "Administración global",
      caption: "Organizaciones y configuración",
      globalConfig: {
        title: "Configuración global",
        caption: "Gestionar los parámetros globales",
      },
      tenants: {
        title: "Organizaciones",
        caption: "Gestionar las organizaciones",
      },
    },
    account: {
      title: "Yo",
      caption: "Perfil",
    },
    organizations: {
      title: "Organizaciones",
      caption: "Organizaciones a las que perteneces",
    },
    security: {
      title: "Seguridad",
      caption: "Autenticación multifactor",
    },
    seed: {
      title: "Inicializar los datos",
      caption: "Inicializar los datos de referencia y los ejemplos",
      reference: {
        title: "Datos de referencia",
        caption:
          "Inicializar los sectores de actividad, las competencias y otros datos de referencia",
        action: "Inicializar los datos de referencia",
        success: "Datos de referencia inicializados con éxito",
        error: "Error al inicializar los datos de referencia",
      },
      sample: {
        title: "Datos de ejemplo",
        caption: "Inicializar las empresas de ejemplo y los datos asociados",
        action: "Inicializar los datos de ejemplo",
        success: "Datos de ejemplo inicializados con éxito",
        error: "Error al inicializar los datos de ejemplo",
      },
    },
  },
  backoffice: "Administración global",
  version: "Versión",
  opensInNewTab: "(se abre en una pestaña nueva)",
};
