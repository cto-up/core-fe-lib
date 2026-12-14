/**
 * Types for schema-driven config UIs (Tenant + Global config pages).
 * Hub ships its own schema arrays of these shapes — the lifted pages
 * receive them via a `:schema` prop.
 */

export type ConfigFieldType =
  | "text"
  | "boolean"
  | "enum"
  | "number"
  /**
   * Dynamic LLM dropdown backed by a registry fetcher (e.g. the hub's
   * pipeline LLM registry). The form renders an LLMSelect filtered by
   * `requiresCapability`. Use this rather than hardcoded `enum` options
   * whenever the value is an `llm_key`.
   */
  | "llm"
  /**
   * A choice among rows the consumer owns (employees, mailboxes…), listed by
   * the `lookups[entry.lookup]` function the config page receives. The value
   * stored is the row's id; the form shows its label.
   */
  | "lookup"
  /**
   * An LLM and how much it reasons before answering, stored as JSON
   * `{"llm": "<llm_key>", "reasoning": "default|off|low|high"}`. Picked like
   * "llm"; the reasoning choices are what the page's `reasoningLevels`
   * function offers for the chosen model. A plain llm_key reads as that model
   * at its default reasoning. Read it with `parseLLMReasoning`.
   */
  | "llmReasoning"
  /**
   * An LLM and its own parameters, stored as JSON
   * `{"llm": "<llm_key>", "settings": {…}}`. Picked like "llm"; the parameters
   * are a JSON object in the provider's names. A plain llm_key reads as that
   * model without parameters. Read it with `parseLLMSettings`.
   */
  | "llmSettings";

/** An "llmReasoning" value. Reasoning "default" leaves the model's own. */
export interface LLMReasoningValue {
  llm: string;
  reasoning: string;
}

/** Reads an "llmReasoning" value; a plain llm_key is that model at "default". */
export function parseLLMReasoning(
  raw: string | null | undefined
): LLMReasoningValue {
  const v = (raw ?? "").trim();
  if (v.startsWith("{")) {
    try {
      const o = JSON.parse(v) as Partial<LLMReasoningValue>;
      return {
        llm: typeof o.llm === "string" ? o.llm : "",
        reasoning:
          typeof o.reasoning === "string" && o.reasoning
            ? o.reasoning
            : "default",
      };
    } catch {
      // Not JSON after all: kept as the model key below.
    }
  }
  return { llm: v, reasoning: "default" };
}

export function stringifyLLMReasoning(v: LLMReasoningValue): string {
  return JSON.stringify({ llm: v.llm, reasoning: v.reasoning || "default" });
}

/** An "llmSettings" value; no settings leaves the model's defaults. */
export interface LLMSettingsValue {
  llm: string;
  settings: Record<string, unknown>;
}

/** The longest JSON of parameters an "llmSettings" field accepts. */
export const MAX_LLM_SETTINGS_CHARS = 4000;

export function isSettingsObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Reads an "llmSettings" value; a plain llm_key has no settings. */
export function parseLLMSettings(
  raw: string | null | undefined
): LLMSettingsValue {
  const v = (raw ?? "").trim();
  if (v.startsWith("{")) {
    try {
      const o = JSON.parse(v) as Partial<LLMSettingsValue>;
      return {
        llm: typeof o.llm === "string" ? o.llm : "",
        settings: isSettingsObject(o.settings) ? o.settings : {},
      };
    } catch {
      // Not JSON after all: kept as the model key below.
    }
  }
  return { llm: v, settings: {} };
}

/** The reasoning levels a model can be asked for; a level not listed cannot
 * be chosen. "default" should always be among them. */
export type ReasoningLevelsFetcher = (
  llmKey: string
) => Promise<Array<{ value: string; label: string }>>;

/** Lists the choices of a "lookup" field: the stored value and its label. */
export type ConfigLookup = () => Promise<
  Array<{ value: string; label: string }>
>;

/**
 * Capability tag that drives which LLM registry rows appear in selectors
 * of type "llm". Mirrors the LLMCapability enum in any pipeline OpenAPI
 * schema — the consumer keeps the two in sync.
 */
export type LLMCapability =
  | "text"
  | "ocr"
  | "layout"
  | "embedder"
  | "reasoning"
  | "code"
  | "moderation";

export interface TenantConfigSchemaEntry {
  key: string;
  label: string;
  description: string;
  type: ConfigFieldType;
  options?: Array<{ value: string; label: string }>;
  /**
   * Only meaningful for `type: "llm"`. The capability filter passed to
   * the registry fetcher — only rows that advertise this capability
   * appear in the dropdown.
   */
  requiresCapability?: LLMCapability;
  /**
   * Only meaningful for `type: "llm"`. Keep only models whose PROVIDER serves
   * this endpoint family — `chat`, `embed`, `image`, `audio`.
   *
   * A different axis from `requiresCapability`, which describes the model. A
   * setting that chooses what will DRAW wants this one: a box that only draws
   * publishes its models through /v1/models, which carries an id and nothing
   * else, so they all arrive tagged `text` and no model-level filter can find
   * them. "audio" is a box that speaks, "audio/transcriptions" one that
   * hears, by file or by stream.
   */
  providerEndpoint?:
    | "chat"
    | "embed"
    | "image"
    | "audio"
    | "audio/transcriptions";
  /**
   * Only meaningful for `type: "llm"`. When set, the dropdown asks the
   * registry for per-(llm_key, taskType) feedback stats and renders
   * rating chips (reliability / formatting / userApproval) next to each
   * option. Match the backend handler `Type()`.
   */
  taskType?: string;
  /**
   * Only meaningful for `type: "lookup"`. The key of the `lookups` prop whose
   * function lists the choices.
   */
  lookup?: string;
  /**
   * Only meaningful for `type: "number"`. The most an administrator of the
   * organisation may set; a super admin goes higher. The server refuses more
   * (core-lib's CapTenantSetting): give both the same number.
   */
  adminMax?: number;
  defaultValue?: string;
  category: string;
}

export interface GlobalConfigSchemaEntry {
  key: string;
  label: string;
  description: string;
  type: ConfigFieldType;
  options?: Array<{ value: string; label: string }>;
  defaultValue?: string;
  category: string;
}

/**
 * Build an O(1) lookup map from any schema array.
 */
export function buildSchemaMap<T extends { key: string }>(
  schema: T[]
): Map<string, T> {
  return new Map(schema.map((e) => [e.key, e]));
}

/**
 * Extract the ordered unique category names from a schema array.
 */
export function extractCategories<T extends { category: string }>(
  schema: T[]
): string[] {
  return [...new Set(schema.map((e) => e.category))];
}
