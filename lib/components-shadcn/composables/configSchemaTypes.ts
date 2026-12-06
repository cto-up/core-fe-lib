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
  | "lookup";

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
