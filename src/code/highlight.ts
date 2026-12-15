/** Languages that have an entry in `grammars`. Each one also needs an icon with the same name. */
export type CodeLanguage = 'rust' | 'sql';

export interface Token {
  text: string;
  type: 'comment' | 'string' | 'keyword' | 'number' | 'type' | 'function' | 'plain';
}

/** Named groups are token types. Order matters: the first one that matches wins. */
const grammars: Record<CodeLanguage, RegExp> = {
  rust: new RegExp(
    [
      String.raw`(?<comment>\/\/.*)`,
      String.raw`(?<string>"(?:\\[^]|[^"\\])*")`,
      String.raw`(?<keyword>'\w+\b(?!')|\b(?:as|const|derive|else|enum|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|static|struct|trait|use|where|while)\b)`,
      String.raw`(?<number>\b\d[\d_]*(?:\.\d+)?)`,
      String.raw`(?<type>\b[A-Z]\w*|\bstr\b)`,
      String.raw`(?<function>\b[a-z_]\w*!?(?=\())`,
      String.raw`(?<plain>\w+|\s+|[^])`,
    ].join('|'),
    'g',
  ),
  sql: new RegExp(
    [
      String.raw`(?<comment>--.*)`,
      // The closing quote is optional, because it is missing for as long as a string is being typed.
      String.raw`(?<string>'(?:[^']|'')*'?)`,
      String.raw`(?<keyword>\b(?:ALL|ALTER|AND|AS|ASC|BEGIN|BETWEEN|BY|CASE|COMMIT|CONNECT|CREATE|DECLARE|DELETE|DESC|DISTINCT|DROP|ELSE|END|EXISTS|FOR|FROM|GROUP|HAVING|IN|INDEX|INSERT|INTERVAL|INTO|IS|JOIN|KEEP|KEY|LAST|LEFT|LESS|LEVEL|LIKE|LOOP|MATCHED|MERGE|NOT|NULL|ON|OR|ORDER|OUTER|OVER|PARTITION|PIVOT|PRIMARY|PRIOR|RANGE|ROLLBACK|ROWNUM|SELECT|SET|SIBLINGS|START|TABLE|THAN|THEN|UNION|UPDATE|USING|VALUES|VIEW|WHEN|WHERE|WITH)\b)`,
      String.raw`(?<type>\b(?:CHAR|CLOB|DATE|NUMBER|TIMESTAMP|VARCHAR2)\b)`,
      String.raw`(?<number>\b\d+(?:\.\d+)?\b)`,
      String.raw`(?<function>\b[A-Z_]\w*(?=\())`,
      String.raw`(?<plain>\w+|\s+|[^])`,
    ].join('|'),
    'gi',
  ),
};

/** Splits code into lines of colored tokens. Tokens that span lines, like strings, are divided between them. */
export function highlight(source: string, language: CodeLanguage): Token[][] {
  const lines: Token[][] = [[]];

  for (const { groups } of source.trimEnd().replaceAll('\r\n', '\n').matchAll(grammars[language])) {
    const [type, value] = Object.entries(groups!).find(([, text]) => text !== undefined) as [Token['type'], string];
    value.split('\n').forEach((text, index) => {
      if (index > 0) lines.push([]);
      if (text) lines.at(-1)!.push({ text, type });
    });
  }

  return lines;
}
