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
    secondFactor: {
      members:
        "Every member has a second factor. | {n} member has no second factor. | {n} members have no second factor.",
      administrators:
        "Every administrator has a second factor. | {n} administrator has no second factor. | {n} administrators have no second factor.",
      effect: "Once this is on, anyone without one adds it before going on.",
    },
    name: "TenantConfig",
    adminMax: "At most {max}. Only a super admin can set more.",
    reasoning: "Reasoning",
    reasoningDefault: "Model default",
    settings: "Parameters (JSON)",
    settingsHint:
      "Optional. The provider's own parameter names. Empty: the model's defaults.",
    settingsInvalid: "Not a valid JSON object: it cannot be saved.",
    settingsTooLong:
      "{size} characters; the limit is {limit}. Remove some parameters.",
    home: {
      title: "Organization configuration",
      createLabel: "Create TenantConfig",
      empty: "No configurations set yet",
      available: "Available configurations",
      unset: "{n} unset",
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
      mailServer: "Mail server",
      noMailServer: "None",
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
    plan: {
      title: "Plan",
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
    agent: {
      badge: "AI agent",
      hint: "An AI agent added by an administrator. It cannot sign in.",
      confirmDelete:
        'Delete the AI agent "{name}"? Its keys stop working at once.',
    },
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
      removedHint:
        "Removed from this organization: no access. Reactivating gives back the same membership and history.",
      reactivate: "Reactivate",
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
      nameRequired: "Field required & max length 100",
    },
    actions: {
      delete: {
        title: "Delete user",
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
      secondFactor: {
        action: "Reset two-factor authentication",
        title: "Reset {name}'s two-factor authentication?",
        body: "For someone who lost their phone or key. Their second factors and recovery codes are removed and they are signed out everywhere. {name} is emailed, signs in with their password, then adds a new one. Make sure the request really comes from {name}.",
        confirm: "Reset",
        done: "{name} can sign in with their password and add a new second factor.",
        failed: "Could not reset the second factor.",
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
      erase: {
        action: "Erase data",
        title: "Erase {name}'s data in this organization?",
        body: "Everything this organization holds about {name} is deleted now: progress, enrollments, conversations and other activity here, then the membership itself. It cannot be undone, and {name} can no longer be reactivated with their history. Their account and other organizations are not touched; to erase the person from the platform, close the account.",
        typeToConfirm: "Type {email} to confirm",
        confirm: "Erase permanently",
        done: "{name}'s data in this organization was erased.",
        failed: "Could not erase this member's data.",
      },
      refused: {
        stillActive:
          "Only a removed member can be erased. Remove {name} from the organization first.",
        title: "Not allowed here",
        otherTenants:
          "{name} also belongs to another organization; this would reach their account there too, which is not yours to change. A platform administrator can do it.",
        alreadyScheduled: "{name}'s account is already scheduled for deletion.",
      },
    },
    messages: {
      emailPlaceholder: "Enter email to check if user exists",
      userFound: "User Found: {name}",
      formPartMissing:
        "Part of this form could not be loaded. You can still save the person.",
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
    switchAction: "Switch to",
    switchTo: "Switch to {name}",
    current: "Current",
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
      core_apiKeys:
        "{count} API key(s) stop working, with any integration that uses them",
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
      office_private:
        "Private cards and notes stay private: nobody receives them, and they are deleted with the rest of the data.",
    },
    leave: {
      title: "Leave {name}?",
      subtitle: "Your progress is kept for a while, so returning restores it.",
      loading: "Checking what leaving costs…",
      dormancy:
        "If you do not return before {date}, your learning data here is deleted.",
      confirm: "Leave organization",
      giveTo: "Give to",
      findPerson: "Find a person",
      noPerson: "Nobody by that name.",
      keepAsIs: "Leave as it is",
      afterDate: "After {date}: {note}",
      targetGone:
        "{name} cannot take this over any more. Choose somebody else.",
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
      scim: "Company directory",
      unknown: "Unknown",
    },
  },
  emailNotSent: {
    sender_stopped:
      "Added. No email went out: our email is stopped. Tell them to sign in at {site}.",
    address_bounced:
      "Added. No email went out: this address bounced on {date}. Check how it is spelled.",
    address_complained:
      "Added. No email went out: this person reported our email as spam. Tell them to sign in at {site}.",
    daily_limit:
      "Added. No email went out: your organization's daily limit of emails is reached. Tell them to sign in at {site}.",
    other: "Added. The email did not leave. Tell them to sign in at {site}.",
  },
  organizationEmail: {
    title: "Organization email",
    subtitle:
      "Send invitations, meetings and reminders from your own address instead of ours.",
    loading: "Loading…",
    failed: "The settings could not be loaded. Reload the page.",
    notEmailed: "Not emailed: your organization has no mail server.",
    forbidden:
      "This page belongs to an organization: open it at the organization's own address, as one of its administrators.",
    leavesFrom: "Email leaves from {from}",
    leavesSince: "Email leaves from {from} since {date}",
    leavesNowhere: "Your organization's email does not leave",
    unreadable:
      "Your mail server's settings cannot be read. Give them again below, or use our address.",
    failing: "Not sending since {since}: {why}",
    notSent: "1 email did not leave. | {n} emails did not leave.",
    banner: {
      missing:
        "Your organization has no mail server: its email does not leave until you add one.",
      notSent:
        "1 email not sent since {since}. | {n} emails not sent since {since}.",
      add: "Add a mail server",
    },
    membersOurs:
      "Password and sign-in emails of your members leave by your server. Those of your administrators, and of people who are also in another organization, leave from {from}.",
    noResets: "While it lasts, your members cannot reset their password.",
    accountEmails: "Every email to our members",
    accountEmailsHelp:
      "Password resets and sign-in links of people in this organization only leave by your server too, whatever their address's domain. If your server fails, they cannot reset their password. Your administrators' still leave from the platform.",
    accountEmailsRequired: "Required by the platform.",
    alwaysOurs:
      "Password and sign-in emails always leave from {from}, so that nobody is locked out when your server is down.",
    dnsMissing:
      "{domain} does not publish {records}: many emails will go to spam. Ask whoever manages your domain to add them. You can continue without it.",
    reset: "Use the platform's address",
    resetConfirm:
      "Your organization's email leaves from {from} again, from now on. Your server's settings are removed.",
    codeSent: "We wrote to {to}. Type the 6 digits to switch on",
    codeHelp:
      "Email will leave from {from}. The code is valid until {time}. Nothing in your inbox? Look in spam.",
    confirm: "Switch on",
    confirmed: "Your organization's email leaves by your server",
    sendAgain: "Send again",
    sentAgain: "Another code is on its way. The first one no longer works.",
    edit: "Change the settings",
    backToCode: "Back to the code",
    formTitle: "Your mail server",
    which: "Account to send with",
    another: "Another mail server",
    fields: {
      host: "Server",
      port: "Port",
      username: "User name",
      password: "Password",
      from: "Address it sends from",
      fromName: "Name people see",
    },
    help: {
      port: "Usually 587, or 465",
      username: "Often the full email address",
      password: "With two-step sign-in, an app password",
      passwordKept: "Leave empty to keep the current one",
    },
    test: "Send a test",
    testing: "Sending…",
    testHelp:
      "We send you a code through this server. Nothing changes until you type it.",
    replyTo: "Replies go to",
    replyToHelp:
      "Emails a person sends get replies to that person. Others: to this address or, if empty, to {from}.",
    save: "Save",
    saved: "Saved",
    dailyMax: "At most per day",
    dailyMaxHelp:
      "Set your mail provider's limit, so that it does not block you. One email to 3 people counts for 3, from here, a workflow or an agent. Empty: no limit.",
    sentToday: "1 email sent today. | {n} emails sent today.",
    sentOf: "{n} of {max} emails sent today.",
    limitReached:
      "{n} of {max} emails sent today: nothing else leaves until midnight UTC.",
    serverAnswer: "The server answered: {answer}",
    refusals: {
      daily_max_invalid: "Give a number of emails, or nothing for no limit.",
      daily_max_platform: "A daily limit needs your own mail server.",
      auth: "The server refused the user name or the password.",
      dial: "The server cannot be reached. Check its name and its port.",
      timeout:
        "The server did not answer in time. Check its name and its port.",
      host_refused:
        "This server is on a private network, which is not allowed here.",
      host_invalid: "Give the server's name and its port.",
      tls: "The server offers no secure connection on this port. Try 587 or 465.",
      username_required: "Give the user name of the mail server.",
      password_required:
        "Give the password again: the server or the user name changed.",
      from_invalid: "This is not an email address.",
      reply_to_invalid: "This is not an email address.",
      sender_rejected:
        "The server does not let this user name send from this address.",
      recipient_rejected: "The server refused to write to your own address.",
      message_rejected: "The server refused the message.",
      connection:
        "The connection to the server failed. Check its name, its port and the password.",
      connection_unknown: "This account no longer exists. Choose another one.",
      account_unavailable:
        "The password of this account cannot be read. Give it again in Connections.",
      sign_in_again:
        "This mailbox must be connected again. Open it in Connections and select Connect.",
      bounced:
        "Your own address bounced earlier today. Try again tomorrow, or ask another administrator.",
      not_configured:
        "This installation cannot keep an organization's mail server.",
      too_many_tests: "Five tests were sent in the last hour. Try again later.",
      code_wrong:
        "This is not the code we sent. | This is not the code we sent. One attempt left. | This is not the code we sent. {n} attempts left.",
      code_expired: "This code is no longer valid. Send another test.",
    },
  },
  mailSender: {
    title: "Email sender",
    subtitle:
      "What came back from the emails the platform sent in the last 7 days. The email provider may suspend the account above 2% bounces or 0.2% spam reports.",
    loading: "Loading…",
    failed: "The figures could not be loaded. Reload the page.",
    empty: "Nothing sent.",
    isOpen: "Email leaves normally",
    openMeans:
      "It stops by itself above 1.5% bounces, or two spam reports over 0.1%. Super admins are alerted at 1%.",
    stoppedBy: {
      bounces: "Stopped on {date}: too many bounces",
      complaints: "Stopped on {date}: too many spam reports",
      person: "Stopped by a super admin on {date}",
    },
    stoppedMeans:
      "Sign-up, invitations and guests get no email. Members who signed in before still do.",
    stop: "Stop email",
    stopConfirm:
      "Sign-up closes, and invitations and guests get no email, until you open it again. Members who signed in before still receive theirs.",
    open: "Open again",
    openConfirm:
      "Sign-up and invitations email again. The figures count from now. Find what caused the bounces first, or it will stop again.",
    sent7d: "Sent in 7 days",
    sent: "Sent",
    bounced: "Bounced",
    complained: "Spam reports",
    bounceLimit: "{rate}, stops above 1.5%",
    complaintLimit: "{rate}, stops above 0.1%",
    byKind: "Kind of email",
    byTenant: "Organization",
    noTenant: "No organization",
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
    allSenders: "All senders",
    otherAccount: "Another account",
    smtpCode: "Server reply code",
    errorClass: "Reason",
    messageId: "Message-ID",
    origin: "Sent by",
    acceptedMeans:
      "Accepted means the mail server took the message. It does not prove the message reached the inbox.",
    statuses: {
      accepted: "Accepted",
      rejected: "Rejected",
      failed: "Failed",
      bounced: "Bounced",
      complained: "Reported as spam",
      suppressed: "Not sent",
    },
    notSent: {
      daily_limit:
        "Not sent: your organization's daily limit of emails was reached.",
      bounced: "Not sent: this address bounced on {date}.",
      complained:
        "Not sent: this person reported our email as spam on {date}. They still receive what they ask for, such as a password reset.",
      sender_stopped:
        "Not sent: email to people who never signed in is stopped for now.",
    },
    bouncedMeans:
      "Bounced means the address does not exist. No other email is sent to it.",
    writeAgain: "Write again",
    writeAgainHelp:
      "If the address exists again, the next email leaves. Another bounce stops it again.",
    writeAgainDone: "The next email to this address leaves.",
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
      account_unavailable: "The organization's email account cannot be read",
      no_mail_server:
        "Your organization has no mail server, and the platform requires one",
      sign_in_again: "The organization's mailbox must be connected again",
      bounced: "The address does not exist",
      complained: "Reported as spam",
      sender_stopped: "Our email is stopped for people who never signed in",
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
      core_organization_email_test: "Test of your mail server",
      core_organization_email_failing: "Alert about your mail server",
      core_organization_email_limit: "Alert about your daily limit",
      core_mail_sender_alert: "Alert about the email sender",
      workflow_send_email: "Workflow email",
      agent_send_email: "Agent email",
      agent_notification: "Agent notification",
      agent_cost_alert: "Cost alert",
      hub_contact_message: "Contact form",
    },
  },
};
