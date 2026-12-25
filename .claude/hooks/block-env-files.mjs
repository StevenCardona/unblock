// PreToolUse hook: blocks reading or printing env files (.env, .env.local, …). `.env.example` stays readable.
// Exit code 2 blocks the tool call and shows the message to Claude.
import { readFileSync } from 'node:fs';

const hookInput = JSON.parse(readFileSync(0, 'utf8'));
const toolInput = hookInput.tool_input ?? {};
const checkedText = [toolInput.file_path, toolInput.path, toolInput.glob, toolInput.command]
  .filter((value) => typeof value === 'string')
  .join('\n');

// `.env` at the start of a path segment or word (so `process.env` does not match), with optional suffixes.
const envFilePattern = /(?:^|[\s"'`=/\\:(])(\.env(?:\.[\w-]+)*)(?![\w-])/g;
const envFiles = [...checkedText.matchAll(envFilePattern)]
  .map((match) => match[1])
  .filter((fileName) => fileName !== '.env.example');

if (envFiles.length > 0) {
  process.stderr.write(
    `Blocked: ${envFiles.join(', ')} holds credentials and must not be read or printed (CLAUDE.md). ` +
      'Use .env.example for variable names; scripts read the env file themselves.\n',
  );
  process.exit(2);
}
