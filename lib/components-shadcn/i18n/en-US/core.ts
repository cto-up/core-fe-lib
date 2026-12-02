export default {
  info: {
    noData: "No data found...",
    notSpecified: "Not specified",
  },
  notifications: {
    failed: "Action failed",
    success: "Action was successful",
  },
  tenantProfile: {
    title: "Profile Settings",
    displayName: "Display Name",
    companyName: "Company Name",
    values: "Company Values",
    tabs: {
      display: "Display",
      company: "Company",
      pictures: "Pictures",
    },
    colors: {
      primary: "Primary Color",
      secondary: "Secondary Color",
      tertiary: "Tertiary Color",
      background: "Background Color",
      accent: "Accent Color",
      info: "Info Color",
      positive: "Success Color",
      warning: "Warning Color",
      text: "Text Color",
    },
    themes: {
      light: "Light Theme",
      dark: "Dark Theme",
    },
    validation: {
      required: "This field is required",
      maxLength: "Maximum length is {n} characters",
      invalidFormat: "Invalid format",
    },
    placeholders: {
      displayName: "Enter display name",
      companyName: "Enter company name",
      values: "Enter company values",
    },
  },
  apiToken: {
    name: "API Token",
    create: "Create API Token",
    revoke: "Revoke Token",
    home: {
      title: "API Tokens",
      createLabel: "Create Token",
    },
    detail: {
      title: "API Token Details",
    },
    fields: {
      name: "Name",
      description: "Description",
      tokenPrefix: "Token Prefix",
      expiresAt: "Expiration Date",
      scopes: "Permissions",
      revokeReason: "Revocation Reason",
      status: "Status",
      lastUsed: "Last Used",
      lastUsedIp: "Last Used IP",
      token: "API Token",
    },
    copyWarning:
      "Important: Copy this token now. You won't be able to see it again!",
    usage: "How to use this token:",
    actions: {
      includeRevoked: "Include Revoked Tokens",
      includeExpired: "Include Expired Tokens",
      copyToken: "Copy token",
      revoke: {
        label: "Revoke",
        confirm: "Are you sure you want to revoke token %{name}?",
      },
      delete: {
        label: "Delete",
        confirm: "Are you sure you want to delete token %{name}?",
      },
    },
  },
  clientApplication: {
    name: "Client Application",
    home: {
      title: "Client Applications",
      createLabel: "Create Application",
    },
    detail: {
      title: "Client Application Details",
    },
    fields: {
      name: "Name",
      description: "Description",
      active: "Active",
      lastUsed: "Last Used",
      tokens: "API Tokens",
      createdAt: "Created At",
      updatedAt: "Updated At",
    },
    actions: {
      deactivate: {
        label: "Deactivate",
        confirm: "Are you sure you want to deactivate application %{name}?",
      },
      delete: {
        label: "Delete",
        confirm: "Are you sure you want to delete application %{name}?",
      },
      manageTokens: "Manage Tokens",
    },
  },
  globalConfig: {
    name: "GlobalConfig",
    home: {
      title: "GlobalConfigs",
      createLabel: "Create Global Config",
    },
    detail: {
      title: "Global Config",
    },
    fields: {
      name: "Name",
      value: "Value",
    },
    actions: {
      delete: {
        label: "Delete",
        confirm: "Are you sure you want to delete global config %{name}?",
      },
    },
  },
  tenantConfig: {
    name: "TenantConfig",
    home: {
      title: "TenantConfigs",
      createLabel: "Create TenantConfig",
    },
    detail: {
      title: "TenantConfig",
    },
    fields: {
      name: "Name",
      value: "Value",
    },
    actions: {
      delete: {
        label: "Delete",
        confirm: "Are you sure you want to delete organization config %{name}?",
      },
    },
  },
  tenant: {
    name: "Organization",
    home: {
      title: "Organizations",
      createLabel: "Create Organization",
    },
    detail: {
      title: "Organization",
    },
    fields: {
      tenantId: "Organization Id",
      name: "Name",
      subdomain: "Subdomain",
      enableEmailLinkSignIn: "Enable Email Link Sign in",
      allowPasswordSignUp: "Allow Password Sign Up",
      allowSignUp: "Allow Sign Up",
    },
    actions: {
      delete: {
        label: "Delete",
        confirm: "Are you sure you want to delete organization %{name}?",
      },
    },
    features: {
      title: "Features",
    },
  },
  role: {
    admin: "Admin",
    superAdmin: "Super Admin",
    customer_admin: "Customer Admin",
    user: "User",
  },
  client: {
    name: "Name",
    home: {
      title: "Clients",
      createLabel: "Create Client",
    },
    detail: {
      title: "Client",
    },
    fields: {
      name: "Name",
    },
    actions: {
      delete: {
        label: "Delete",
        confirm: "Are you sure you want to delete client %{name}?",
      },
    },
  },
  user: {
    home: {
      title: "Users",
      createLabel: "Add",
    },
    detail: {
      title: "User",
      addUser: "Add User",
    },
    fields: {
      name: "Name",
      noName: "No name set",
      email: "Email",
      password: "Password",
      roles: "Roles",
      commercialLevel: "Commercial Level",
      tenantRoles: "Organization Roles",
      globalRoles: "Global Roles",
      status: "Status",
      lastActive: "Last active",
      lastSignIn: "Last sign-in",
    },
    status: {
      emailVerified: "Email Verified",
      enabled: "Enabled",
      updated: "Updated",
      active: "Active",
      inactive: "Inactive",
      pending: "Pending",
      suspended: "Suspended",
      removed: "Removed",
      unverified: "Unverified email address",
      emailUnverified:
        "This address has never been verified. Verification is not required to sign in, but mail to it may not be reaching anyone.",
      unknown: "Unknown",
      unknownHint:
        "The sign-in provider could not be reached, so this account's state is unknown.",
      missing: "No sign-in account",
      missingHint:
        "No identity exists for this user at the sign-in provider — a record left behind by an earlier provider. Nobody can sign in as it.",
      never: "Never",
      notRecorded: "—",
      notRecordedHint:
        "No activity recorded yet. Activity has only been tracked since this was added, so an existing user shows nothing until their next visit.",
      lastActiveAt: "Last active {at}, accurate to within a few minutes.",
      signedInAt:
        "Signed in {at}. Sessions last 30 days, so this is when credentials were last entered — not the last time the account was used.",
      noSessionOnRecord:
        "No session on record. Sessions are pruned once they expire, so an older sign-in may no longer be visible.",
    },
    validation: {
      invalidEmail: "Not a valid email",
      rolesRequired:
        "Users can have multiple roles. At least one role must be selected.",
      nameRequired: "Field required & max length 50",
    },
    actions: {
      delete: {
        confirm: "Are you sure you want to delete user {name}?",
      },
      removeFromTenant: "Remove from Organization",
      removeFromTenantConfirm:
        "Remove {name} from this organization? They lose access here, but their account stays active in other organizations.",
      checkEmail: "Check",
      checking: "Checking...",
    },
    dataRights: {
      menu: "Actions for {name}",
      export: "Export their data",
      remove: "Remove from the organization",
      self: "For your own account, use My organizations.",
      leave: {
        title: "Remove {name} from the organization?",
        subtitle:
          "{name} loses access to this organization now. Their account and their other organizations are untouched.",
        dormancy:
          "Unless {name} returns before {date}, their data in this organization is deleted.",
        confirm: "Remove from the organization",
        done: "{name} was removed from the organization.",
      },
      close: {
        action: "Close their account",
        title: "Close {name}'s account?",
        body: "The account and everything it holds will be deleted on {date}. {name} is emailed and can keep the account by signing in before then.",
        reason: "Reason (optional, shown in Accounts pending deletion)",
        confirm: "Close the account",
        done: "{name}'s account will be deleted on {date}.",
        failed: "Could not close this account.",
      },
      refused: {
        title: "Not allowed here",
        otherTenants:
          "{name} also belongs to another organization; their data there is not yours to export or close. A platform administrator can do it, or {name} can do it from their account.",
        alreadyScheduled: "{name}'s account is already scheduled for deletion.",
      },
    },
    messages: {
      emailPlaceholder: "Enter email to check if user exists",
      userFound: "User Found: {name}",
      userFoundDescription:
        "This user exists and is a member of {count} organization(s). Select roles below to add them to this organization.",
      alreadyMember: "Already a Member",
      alreadyMemberDescription:
        "This user is already a member of this organization.",
      editUser: "Edit user",
      userNotFound: "User Not Found",
      userNotFoundDescription:
        "This email is not registered. Fill in the details below to create a new user.",
    },
    roleDescriptions: {
      admin: "Full organization access",
      customerAdmin: "Administrative access",
      user: "Standard user access",
      superAdmin: "Full system access",
    },
  },
  organizations: {
    title: "Organizations",
    subtitle:
      "The organizations you belong to. Leaving one keeps your account and every other membership.",
    loading: "Loading your organizations…",
    empty: "You do not belong to any organization yet.",
    joined: "joined {date}",
    onlyOrganization:
      "Your only organization — close your account below to leave it.",
    leaveAction: "Leave",
    leftToast: "You have left the organization.",
    dangerZone: "Danger zone",
    closeHint:
      "Closing your account removes you from every organization and deletes your account after 30 days.",
    closeAction: "Close my account",
    deletionBlocksNavigation:
      "Your account is scheduled for deletion on {date}. Keep your account to carry on using it.",
    deletionScheduled: "Your account is scheduled for deletion on {date}.",
    keepAccount: "Keep my account",
    deletionCancelled: "Your account will be kept.",
    impacts: {
      lms_enrollments:
        "You lose access to {count} course(s) in this organization",
      lms_certificates: "{count} certificate(s) stay valid and verifiable",
      lms_authoredPublishedCourses:
        "{count} published course(s) you authored need a decision",
      lms_authoredDraftCourses:
        "{count} draft course(s) you own need a decision",
      lms_decks: "{count} study deck(s) you created",
      lms_clonedVoices: "{count} cloned voice(s) of yours",
      lms_activeSubscription:
        "{count} active subscription(s) in this organization",
    },
    leave: {
      title: "Leave {name}?",
      subtitle: "Your progress is kept for a while, so returning restores it.",
      loading: "Checking what leaving costs…",
      dormancy:
        "If you do not return before {date}, your learning data here is deleted.",
      confirm: "Leave organization",
      transferTarget: "User ID of the member to transfer to",
      decisionsOutstanding: "Answer the items above before leaving.",
      previewFailed: "Could not check what leaving costs.",
      failed: "Could not leave this organization.",
      actions: {
        transfer: "Transfer to another member",
        keep: "Leave them with the organization",
        unpublish: "Unpublish them",
        cancelAtPeriodEnd: "Cancel the subscription",
      },
    },
    close: {
      title: "Close your account",
      subtitle:
        "This removes you from {count} organization(s) and deletes your account.",
      grace:
        "Nothing is deleted today. You have 30 days to change your mind — signing in cancels it.",
      checking: "Checking what you own…",
      defaultPolicy:
        "Leave unanswered and we transfer it to an administrator of that organization.",
      export: "Download my data",
      exportFailed: "Could not prepare your data export.",
      confirmLabel: "Type your email address to confirm",
      confirm: "Schedule deletion",
      emailMismatch: "That is not the email address of this account.",
      failed: "Could not schedule the deletion.",
    },
  },
  userProfile: {
    title: "User Profile",
    fields: {
      name: "Name",
      title: "Title",
      about: "About",
      interests: "Interests",
      skills: "Skills",
      socialNetworks: "Social Networks",
      timeZone: "Time zone",
    },
    timeZone: {
      automatic: "Automatic",
      change: "Change",
      search: "Search time zones…",
      empty: "No time zone found.",
      saved: "Time zone saved",
    },
  },
  actions: {
    confirm: "Confirm",
    cancel: "Cancel",
    verify: "Verify",
    verifying: "Verifying...",
    invite: "Invite",
  },
  dataProtection: {
    title: "Data protection",
    subtitle:
      "What the platform does with personal data, and where each setting lives.",
    core: {
      yourself: {
        title: "For yourself",
        export: "Export your data",
        leave: "Leave an organization",
        close: "Close your account",
        where: "My organizations",
      },
      member: {
        title: "For a member",
        export: "Export a member's data",
        leave: "Remove a member from the organization",
        close: "Close a member's account",
        where: "Administration → Users",
      },
      lifecycle: {
        title: "Account lifecycle",
        leftMembership: "Data kept after leaving an organization",
        deletionGrace: "Grace period before an account is erased",
        days90: "90 days",
        days30: "30 days",
        pendingDeletions: "Accounts pending deletion",
        emailActivity: "Email activity (who was mailed, whether it left)",
      },
      legal: {
        title: "Legal pages",
        privacy: "Privacy policy",
        terms: "Terms of use",
        cookies: "Cookie policy",
      },
    },
  },
  pendingDeletions: {
    title: "Accounts pending deletion",
    subtitle:
      "Members whose account will be deleted: they asked to close it, or were warned for inactivity. Soonest first.",
    account: "Account",
    stage: "Status",
    since: "Since",
    deletesOn: "Deleted on",
    tenants: "Organizations",
    closureRequested: "Closure requested",
    closedForInactivity: "Closed for inactivity",
    closedByAdmin: "Closed by an administrator",
    inactiveSince: "Inactive since {date}",
    inactive: "Inactive",
    requestedOn: "Requested {date}",
    warnedOn: "Warned {date}",
    unlessSignIn: "unless they sign in",
    loading: "Loading…",
    empty: "No account is pending deletion.",
    failed: "The accounts pending deletion could not be loaded.",
  },
  activity: {
    title: "Audit log",
    subtitle:
      "Who did what in this organization, and how: on the web, with an API key, through MCP or as an automatic job.",
    kind: "Kind",
    kindPlaceholder: "Kind, e.g. page",
    action: "Action",
    actionPlaceholder: "Action, e.g. page.moved",
    from: "From",
    to: "To",
    search: "Filter",
    clear: "Show everyone",
    onlyPerson: "Only {name}",
    onlyPersonHint: "Show only what this person did",
    when: "When",
    who: "Who",
    how: "How",
    what: "What",
    on: "On",
    loading: "Loading…",
    failed: "The activity could not be loaded.",
    empty: "Nothing recorded yet.",
    more: "Load more",
    job: "Automatic job",
    deletedUser: "Deleted user",
    via: {
      web: "Web",
      api_key: "API key",
      mcp: "MCP",
      agent: "Agent",
      voice: "Voice",
      job: "Job",
      unknown: "Unknown",
    },
  },
  emailActivity: {
    title: "Email activity",
    subtitle:
      "Whether each email this organization sent was accepted by the mail server. Addresses are masked; type an exact address to find it. Kept 90 days.",
    sentAt: "Sent",
    kind: "Email",
    recipient: "Recipient",
    status: "Status",
    allStatuses: "All statuses",
    addressPlaceholder: "Exact email address",
    search: "Search",
    previous: "Previous",
    next: "Next",
    loading: "Loading…",
    empty: "No email matches.",
    failed: "The email activity could not be loaded.",
    account: "Sent through",
    systemAccount: "Platform mail server",
    smtpCode: "Server reply code",
    errorClass: "Reason",
    messageId: "Message-ID",
    origin: "Sent by",
    acceptedMeans:
      "Accepted means the mail server took the message. It does not prove the message reached the inbox.",
    statuses: { accepted: "Accepted", rejected: "Rejected", failed: "Failed" },
    origins: {
      workflow_run: "Open the workflow run",
      agent_run: "Open the agent run",
    },
    errors: {
      compose: "The message could not be built",
      dial: "The mail server could not be reached",
      tls: "The mail server offers no secure connection",
      auth: "The mail server refused the login",
      timeout: "The mail server did not answer in time",
      connection: "The connection to the mail server failed",
      sender_rejected: "The mail server refused the sender",
      recipient_rejected: "The mail server refused the recipient",
      message_rejected: "The mail server refused the message",
    },
    kinds: {
      core_password_reset: "Password reset",
      core_password_set: "Set your password",
      core_email_verification: "Email verification",
      core_signup_attempt: "Sign-up attempt",
      core_membership_added: "Added to the organization",
      core_magic_link: "Sign-in link",
      core_tenant_invitation: "Invitation",
      core_inactive_warning: "Inactivity warning",
      core_admin_closure: "Account closed by an administrator",
      workflow_send_email: "Workflow email",
      agent_send_email: "Agent email",
      agent_notification: "Agent notification",
      agent_cost_alert: "Cost alert",
      hub_contact_message: "Contact form",
    },
  },
};
