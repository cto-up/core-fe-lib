export default {
  error: "Authentication Error",
  showPassword: "Show password",
  hidePassword: "Hide password",
  noAccess: {
    title: "Access Required",
    subtitle: "You don't have access to this organization yet",
    message1:
      "Your account is authenticated, but you need to request access to",
    message2: "to continue.",
    message3:
      "Please contact your administrator to grant you access to this organization.",
    signedInAs: "Signed in as",
    signOutButton: "Sign Out",
    contactAdminButton: "Contact Administrator",
    emailSubject: "Access Request for {tenantName}",
    emailBody:
      "Hello,\n\nI would like to request access to {tenantName}.\n\nMy email: {userEmail}\n\nThank you.",
  },
  alreadySignedIn: {
    title: "You're already signed in",
    subtitle: "This browser already has an active session.",
    signedInAs: "Signed in as",
    continueButton: "Continue",
    switchButton: "Sign in as a different user",
    switching: "Signing out...",
    toastTitle: "Already signed in",
    toastDescription: "We've taken you back to where you left off.",
  },
  // Kratos redirects here (selfservice.flows.error.ui_url) when a flow
  // dies before it can render — expired, interrupted, or traits rejected.
  flowError: {
    title: "Sign-in could not be completed",
    subtitle: "Nothing was changed on your account.",
    generic:
      "The sign-in attempt expired or was interrupted. Starting again usually resolves it.",
    reference: "Reference",
    retry: "Back to sign-in",
  },
  // Where a social sign-in round-trip lands: the identity exists, the
  // tenant membership is being attached. See ADR 039 in the lms repo.
  socialCallback: {
    working: { title: "Finishing sign-in", body: "Setting up your account…" },
    denied: {
      title: "This space is invite-only",
      body: "Your account signed in, but this space doesn't accept self-service sign-ups. Ask an administrator for an invitation.",
    },
    failed: {
      title: "We couldn't finish signing you in",
      body: "Your account was created, but we couldn't connect it to this space. Please try again in a moment.",
    },
    backToSignIn: "Back to sign-in",
  },
  welcome: {
    title: "Welcome to {name}",
    askInvite: "New here? Ask your administrator for an invitation.",
    poweredBy: "Powered by",
    privacy: "Privacy",
    terms: "Terms",
    legal: "Legal",
  },
  signIn: {
    title: "Sign In",
    subtitle: "Sign in to access your account",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    loginButton: "Login",
    forgotPassword: "Forgot Password?",
    noAccount: "Don't have an account yet?",
    signUpLink: "Sign up",
    // Social sign-in buttons are rendered from the Kratos login flow; the
    // provider name is substituted at runtime.
    continueWith: "Continue with {provider}",
    orContinueWith: "or",
    // Replaces Kratos's own wording for message 1010016 — an email that
    // already belongs to a password account. Reassure, don't report.
    linkAccount:
      "You already have an account with {email}. Enter your password once and we'll connect {provider} to it — next time, one click is enough.",
  },
  sso: {
    changeEmail: "Change",
    continue: "Continue",
    otherWay: "Sign in another way",
    tooMany: "Too many attempts from your network. Try again in a minute.",
    unreachable: "We could not reach your organization's sign-in. Try again.",
    refusedTitle: "We could not sign you in",
    reference: "Reference for your administrator: {reference}",
    tryAgain: "Try again",
    refusals: {
      sso_start_again:
        "This sign-in took too long, or was started in another browser. Try again.",
      sso_no_email:
        "Your organization's sign-in sent no email address. Your administrator can fix it.",
      sso_domain_not_allowed:
        "Your email address is on a domain that your organization has not verified here. Your administrator can add it.",
      sso_disabled_in_directory:
        "Your organization has disabled your account. Ask your administrator.",
      sso_platform_account:
        "Your account belongs to the platform's own team, and cannot be used this way.",
      sso_other_person:
        "This email address belonged to somebody else here. Your administrator can settle it in Single sign-on.",
      sso_refused_by_provider:
        "Your organization's sign-in refused. Ask your administrator to give you access to this app.",
      sso_provider_down:
        "Your organization's sign-in does not answer. The problem is there, not here. Try again in a few minutes.",
      sso_answer_refused:
        "The answer of your organization's sign-in could not be accepted. Your administrator can check the connection.",
      sso_required:
        "Your organization asks you to sign in with its own account.",
      membership_inactive:
        "An administrator removed your access. Ask them to give it back.",
      other: "Something went wrong. Try again, or ask your administrator.",
    },
    administrator: {
      sso_kept_out:
        "Your company directory has this person disabled. Enable them there first.",
      sso_last_password_keeper:
        "This is the last person who keeps a password while single sign-on is required. Choose another one first, in Single sign-on.",
    },
    renew: {
      title: "Sign in again",
      working: "Taking you to your organization's sign-in…",
      done: "You are signed in. You can close this tab.",
    },
    session: {
      soon: "Your sign-in ends in 1 minute. | Your sign-in ends in {minutes} minutes.",
      stay: "Stay signed in",
      hide: "Hide",
      over: "Your sign-in has ended. What you do is no longer saved.",
      again: "Sign in again",
      title: "Sign in again",
      kept: "Your sign-in has ended. It opens in a new tab; this page stays as it is, and goes on afterwards.",
      later: "Not now",
      refusedTitle: "The sign-in did not work",
      refused:
        "You came back from your organization's sign-in, and it is still asked for. Try again, or give your administrator this code: sso_required.",
      signOut: "Sign out",
    },
  },
  publicForm: {
    addressUnreachable: "We can't write to this address. Is it spelled right?",
    checkFailed:
      "The check against bots failed. Reload the page and try again.",
    tooManyAddresses:
      "Too many requests from your network. Try again in {minutes} minutes.",
    signUpPaused: "Sign-up is paused for now. Try again later.",
    emailRequired: "Enter your email address.",
  },
  signUp: {
    title: "Sign Up",
    subtitle: "Create your account",
    magicLinkSubtitle: "Enter your details to get started",
    nameLabel: "Name",
    nameRequired: "Name is required",
    emailLabel: "Email Address",
    emailInvalid: "Please enter a valid email",
    continueButton: "Continue",
    haveAccount: "Already have an account?",
    signInLink: "Sign in",
    disabled: "Sign up is disabled",
    checkEmail: "Check Your Email",
    universalMessage:
      "We've sent a secure link or code if this email is associated with an account.",
    emailSentTo: "Sent to:",
    nextSteps: "What to do next:",
    step1: "Check your email inbox",
    step2: "Click the secure link we sent you",
    step3: "You'll be signed in automatically, and can set your password",
    changeEmail: "Entered the wrong email?",
    backToSignIn: "Back to sign in",
    secureExplainer:
      "We'll send you a secure link to continue. No password needed — the link lets you set your password once you're in.",
    spamHint: "Don't see the email? Check your spam or junk folder.",
    resendButton: "Resend the email",
    resending: "Sending...",
    resendCooldown: "Resend in {seconds}s",
    notifications: {
      resent: "Email sent again",
      validationError: "Please enter a valid email address.",
      error: "Something went wrong. Please try again.",
    },
  },
  emailVerification: {
    loading: {
      title: "Verifying your email...",
      subtitle: "Please wait while we confirm your email address.",
    },
    success: {
      title: "Email Verified Successfully!",
      subtitle:
        "Your email address has been confirmed. You now have full access to your account.",
      continueButton: "Continue to Dashboard",
      signInButton: "Sign In",
    },
    error: {
      title: "Verification Failed",
      noToken: "No verification token provided. Please check your email link.",
      network: "Network error. Please check your connection and try again.",
      resendHelpText: "Need a new verification link?",
      resendButton: "Resend Verification Email",
      resending: "Sending...",
      resendCooldown: "Resend in {seconds}s",
      backToSignIn: "Back to Sign In",
      contactSupport: "Contact Support",
    },
    expired: {
      title: "Verification Link Expired",
      subtitle:
        "This verification link has expired for security reasons. Verification links are valid for 24 hours.",
      getNewLinkButton: "Get New Verification Link",
      backToSignIn: "Back to Sign In",
    },
    toasts: {
      success: "Email verified successfully!",
      resendSuccess: "Verification email sent! Please check your inbox.",
      networkError: "Network error. Please try again.",
      resendFailed: "Could not resend the verification email.",
    },
  },
  passwordReset: {
    title: "Reset Password",
    emailLabel: "Email",
    newPasswordLabel: "New Password",
    resetButton: "Reset Password",
    sending: "Sending...",
    emailSent: "Password reset email sent",
    emailSentDescription:
      "Please check your email for password reset instructions.",
    error: "Failed to send password reset email",
    success: "Password reset successfully",
    checkEmailTitle: "Check your email",
    checkEmailDescription:
      "If an account exists for this address, we've sent a secure link to reset your password.",
    emailSentTo: "Sent to:",
    spamHint: "Don't see the email? Check your spam or junk folder.",
    closePageHint:
      "Open the link to set a new password. You can now close this page.",
  },
  recovery: {
    title: "Set Your Password",
    activatingLink: "Activating recovery link...",
    pleaseSetPassword: "Please set your password",
    newPasswordLabel: "New Password",
    newPasswordPlaceholder: "Enter your new password",
    confirmPasswordLabel: "Confirm Password",
    confirmPasswordPlaceholder: "Confirm your new password",
    setPasswordButton: "Set Password",
    settingPassword: "Setting Password...",
    mismatchedPasswords: "Mismatched Passwords",
    passwordTooShort: "Password must be at least 8 characters long",
    passwordsDoNotMatch: "Passwords do not match",
    invalidLink:
      "Invalid recovery link. Missing required parameters (flow or token).",
    invalidToken: "Recovery link is invalid.",
    csrfTokenError: "Failed to extract CSRF token from settings flow",
    sessionExpired: "Session expired. Please request a new recovery link.",
    processingError: "Failed to process recovery link. Please try again.",
    failedToSetPassword: "Failed to set password",
    passwordSetSuccess: "Password set successfully! Redirecting to sign in...",
    requestNewLink: "Please request a new password reset link.",
    linkExpired: "This link has expired or has already been used.",
    linkExpiredOnly: "This link has expired.",
    linkAlreadyUsed: "This link has already been used.",
    cookiesBlocked:
      "Your browser is blocking cookies, which this page needs to sign you in. Enable cookies for this site and open the link again.",
    requestNewLinkButton: "Request a new link",
    diagnosticsTitle: "Technical details",
    diagnosticsCopy: "Copy details",
    diagnosticsCopied: "Copied",
    continuePrompt: "Confirm below to finish opening your account.",
    continueBody: "Your link is ready. Confirm to open your account.",
    continueButton: "Continue",
    conflictTitle: "You're already signed in",
    conflictSignedInAs: "Signed in as",
    conflictBody:
      "If this link was sent to a different address, sign out first — otherwise you would be changing the password of the account above.",
    conflictUseLink: "Sign out and open the link",
    conflictContinue: "Continue with this account",
    conflictSignOutFailed:
      "We could not sign you out. Sign out from the menu, then open the link again.",
  },
  securitySettings: {
    title: "Security Settings",
    subtitle: "Manage your account security and multi-factor authentication",
    signedInAs: "Signed in as {email}",
    required: {
      title: "Add a second factor to go on",
      message:
        "Your organization requires one. Set up an authenticator app or a security key below, then continue.",
      goOn: "Continue",
    },
    otherAccount: {
      title: "The app uses a different account",
      message:
        "To change the security settings of the account you use in the app, sign in here with that account. You will be signed out of the current one in this browser.",
      switch: "Switch account",
    },
  },
  loginSuccess: "Successfully signed in",
  logoutSuccess: "Successfully signed out",
  success: "Success",
};
