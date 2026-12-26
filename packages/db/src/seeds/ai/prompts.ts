import { readFile } from 'node:fs/promises';

import { sql } from 'drizzle-orm';

import type { DatabaseExecutor } from '@unblock/db/client';
import { prompts } from '@unblock/db/schema/ai/prompts';

type PromptSeed = { key: string; version: number; outputSchemaKey: string };

/** The text of each one is `seeds/prompts/<key>/v<version>.md`. */
export const promptSeeds: readonly PromptSeed[] = [
  { key: 'answer.evaluate', version: 1, outputSchemaKey: 'answer.evaluate' },
  { key: 'exercise.generate.reading-comprehension', version: 1, outputSchemaKey: 'exercise.generate' },
  { key: 'exercise.generate.listen-choice', version: 1, outputSchemaKey: 'exercise.generate' },
  { key: 'exercise.generate.write-task', version: 1, outputSchemaKey: 'exercise.generate' },
];

/** Inserts the prompt files. The active version is chosen only on the first insert; later the admin decides it. */
export async function seedPrompts(database: DatabaseExecutor): Promise<void> {
  const rows = await Promise.all(
    promptSeeds.map(async (seed) => ({
      ...seed,
      text: await readPromptFile(seed),
      suggestedModel: 'openai/gpt-oss-120b',
      isActive: true,
    })),
  );

  await database
    .insert(prompts)
    .values(rows)
    .onConflictDoUpdate({
      target: [prompts.key, prompts.version],
      set: { text: sql`excluded.text`, suggestedModel: sql`excluded.suggested_model` },
      setWhere: sql`${prompts.createdBy} is null and (${prompts.text}, ${prompts.suggestedModel}) is distinct from (excluded.text, excluded.suggested_model)`,
    });
}

/** Line endings depend on the Git settings of each machine; the stored text must not. */
async function readPromptFile({ key, version }: PromptSeed): Promise<string> {
  const file = new URL(`../prompts/${key}/v${version.toString()}.md`, import.meta.url);
  const text = await readFile(file, 'utf8');

  return text.replaceAll('\r\n', '\n').trim();
}
