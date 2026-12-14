/** The limits of a JSON Schema property that a form respects. */
export interface SchemaLimits {
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  maxItems?: number;
}

export function withinLimits(limits: SchemaLimits, value: unknown): boolean {
  const { maxLength, minimum, maximum, maxItems } = limits;
  if (typeof value === "string")
    return maxLength === undefined || [...value].length <= maxLength;
  if (typeof value === "number")
    return value >= (minimum ?? -Infinity) && value <= (maximum ?? Infinity);
  if (Array.isArray(value))
    return maxItems === undefined || value.length <= maxItems;
  return true;
}

/** Whether every value respects its property; a screen asks before it sends. */
export function withinSchemaLimits(
  schema: unknown,
  values: Record<string, unknown>
): boolean {
  const properties =
    (schema as { properties?: Record<string, SchemaLimits> } | null)
      ?.properties ?? {};
  return Object.entries(properties).every(([name, limits]) =>
    withinLimits(limits, values[name])
  );
}
