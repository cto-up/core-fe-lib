// What a person signs in to, switches between and administers is an
// "organization" on screen; `tenant` stays in code (style guide § Words).
const ENGLISH =
  /(?<![\p{L}_{/-])(workspaces?|tenants?|organisations?)(?![\p{L}_}/])/iu;
const OTHERS =
  /(?<![\p{L}_{/-])(workspaces?|tenants?|espaces? de travail|locataires?|mandant\p{L}*|arbeitsbereich\p{L}*|espacios? de trabajo|inquilinos?|spazio? di lavoro|espaços? de trabalho)(?![\p{L}_}/])/iu;

/**
 * The texts that call an organization something else, as "key: text". A text
 * about Slack keeps Slack's word; `allow` names the keys of other exceptions.
 */
export function wrongTenantWords(
  messages: unknown,
  locale: string,
  allow: RegExp[] = []
): string[] {
  const words = locale.startsWith("en") ? ENGLISH : OTHERS;
  const out: string[] = [];
  const visit = (node: unknown, key: string) => {
    if (typeof node === "string") {
      if (
        words.test(node) &&
        !/slack/i.test(node) &&
        !allow.some((a) => a.test(key))
      )
        out.push(`${key}: ${node}`);
    } else if (node && typeof node === "object")
      for (const [k, v] of Object.entries(node))
        visit(v, key ? `${key}.${k}` : k);
  };
  visit(messages, "");
  return out;
}

/** The same for every locale file of a glob, as "file key: text". */
export function wrongTenantWordsIn(
  files: Record<string, unknown>,
  allow: RegExp[] = []
): string[] {
  return Object.entries(files).flatMap(([path, mod]) => {
    const locale = /\/(en-US|en|fr|de|es|it|pt)(?=[/.])/.exec(path)?.[1];
    if (!locale) return [];
    return wrongTenantWords(mod, locale, allow).map((w) => `${path} ${w}`);
  });
}
