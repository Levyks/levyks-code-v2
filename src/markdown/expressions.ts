/**
 * Expressions written as `{name("argument")}` inside Markdown.
 * Only the functions listed here can be called: the source is parsed, never passed to `eval`.
 */
const functions: Record<string, (...args: string[]) => string | number> = {
  yearsSince: (yearMonth = '') => yearsSince(yearMonth),
};

/** Takes a year and month on purpose: an exact birth date should not ship to every visitor. */
export function yearsSince(yearMonth: string, now = new Date()): number {
  const [year = 0, month = 1] = yearMonth.split('-').map(Number);
  const isBeforeAnniversary = now.getMonth() + 1 < month;
  return now.getFullYear() - year - (isBeforeAnniversary ? 1 : 0);
}

export function evaluate(source: string): string {
  const [, name = '', args = ''] = /^(\w+)\((.*)\)$/.exec(source.trim()) ?? [];
  if (!Object.hasOwn(functions, name)) throw new Error(`Unknown expression: {${source}}`);
  return String(functions[name]!(...(JSON.parse(`[${args}]`) as string[])));
}
