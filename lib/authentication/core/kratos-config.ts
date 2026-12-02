/**
 * Kratos Configuration - Injectable config for the shared library
 *
 * Consuming apps must call `configureKratos()` before using any Kratos service.
 * This avoids a hard dependency on app-specific paths like `@/config/kratos`.
 */

/**
 * Where a native app keeps the Kratos session token. Its presence switches the
 * Kratos client to API flows: the token comes back in the response body and the
 * app sends it as X-Session-Token, because a native app has no session cookie.
 */
export interface SessionTokenStore {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
}

export interface KratosConfig {
  /** Kratos Public API endpoint (browser-accessible) */
  publicUrl: string;
  /** Set only in a native app: use Kratos API flows and keep the token here. */
  sessionToken?: SessionTokenStore;
  /**
   * Set only in a native app: its security settings page on the web, where a
   * security key is set up (office#424). Never put the session token in it.
   */
  securitySettingsUrl?: () => string;
}

let _config: KratosConfig | null = null;

/**
 * Configure the Kratos service with app-specific settings.
 * Must be called once at app startup before any Kratos API calls.
 */
export function configureKratos(config: KratosConfig): void {
  _config = config;
}

/**
 * Get the current Kratos configuration.
 * Throws if `configureKratos()` has not been called.
 */
export function getKratosConfig(): KratosConfig {
  if (!_config) {
    throw new Error(
      "Kratos not configured. Call configureKratos({ publicUrl }) at app startup."
    );
  }
  return _config;
}
