import type { Database } from '@unblock/db/client';
import { prompts, type Prompt } from '@unblock/db/schema/ai/prompts';
import { and, eq } from 'drizzle-orm';

export type StoredPrompt = Pick<Prompt, 'id' | 'text'>;

export class PromptsRepository {
  constructor(private readonly database: Database) {}

  async findActive(key: string): Promise<StoredPrompt | undefined> {
    const [prompt] = await this.database
      .select({ id: prompts.id, text: prompts.text })
      .from(prompts)
      .where(and(eq(prompts.key, key), eq(prompts.isActive, true)));

    return prompt;
  }

  async findVersion(key: string, version: number): Promise<StoredPrompt | undefined> {
    const [prompt] = await this.database
      .select({ id: prompts.id, text: prompts.text })
      .from(prompts)
      .where(and(eq(prompts.key, key), eq(prompts.version, version)));

    return prompt;
  }
}
