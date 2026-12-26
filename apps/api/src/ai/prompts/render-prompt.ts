const variablePattern = /\{\{(\w+)\}\}/g;
const closingTagPattern = /<\/(\w+)>/g;

/** Fills the `{{variables}}` of a prompt. A value can never open or close one of the tags of the prompt. */
export function renderPrompt(template: string, variables: Record<string, string>): string {
  assertSameVariables(template, variables);

  const tagNames = listMatches(template, closingTagPattern);

  return template.replaceAll(variablePattern, (_match, name: string) =>
    neutraliseTags(variables[name] ?? '', tagNames),
  );
}

function assertSameVariables(template: string, variables: Record<string, string>): void {
  const expectedNames = listMatches(template, variablePattern);
  const missingNames = expectedNames.filter((name) => !Object.hasOwn(variables, name));
  const unknownNames = Object.keys(variables).filter((name) => !expectedNames.includes(name));

  if (missingNames.length > 0 || unknownNames.length > 0) {
    throw new Error(
      `Prompt variables do not match. Missing: ${missingNames.join(', ')}. Unknown: ${unknownNames.join(', ')}`,
    );
  }
}

function neutraliseTags(value: string, tagNames: string[]): string {
  if (tagNames.length === 0) {
    return value;
  }

  const tagStart = new RegExp(`<(?=[\\s/]*(?:${tagNames.join('|')}))`, 'gi');

  return value.replaceAll(tagStart, '&lt;');
}

function listMatches(text: string, pattern: RegExp): string[] {
  const names = Array.from(text.matchAll(pattern), (match) => match[1] ?? '');

  return [...new Set(names)];
}
