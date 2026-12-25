// PostToolUse hook: runs the repo's Prettier on the file Claude just wrote or edited.
// Does nothing until Prettier is installed in the repo (S01) or for files Prettier does not handle.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const hookInput = JSON.parse(readFileSync(0, 'utf8'));
const filePath = hookInput.tool_input?.file_path ?? hookInput.tool_response?.filePath;
const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const prettierBin = path.join(projectDir, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

if (typeof filePath === 'string' && existsSync(filePath) && existsSync(prettierBin)) {
  execFileSync(process.execPath, [prettierBin, '--write', '--ignore-unknown', '--log-level', 'warn', filePath], {
    cwd: projectDir,
    stdio: ['ignore', 'ignore', 'inherit'],
  });
}
