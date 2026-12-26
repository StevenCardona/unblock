import { createHash } from 'node:crypto';

import { z } from 'zod';

// The part of JSON Schema that the capabilities use
const schemaNodeSchema = z.object({
  type: z.enum(['object', 'array', 'string', 'integer', 'number', 'boolean']),
  properties: z.record(z.string(), z.unknown()).default({}),
  items: z.unknown().optional(),
  enum: z.array(z.string()).optional(),
  minItems: z.int().default(1),
  maxItems: z.int().optional(),
  minimum: z.number().default(0),
  maximum: z.number().default(100),
});

/** A value that satisfies the schema. The same schema and seed always give the same value. */
export function buildFakeValue(schema: unknown, seed: string, name = 'value'): unknown {
  const node = schemaNodeSchema.parse(schema);
  const hash = hashToInteger(`${seed}/${name}`);

  switch (node.type) {
    case 'object':
      return Object.fromEntries(
        Object.entries(node.properties).map(([key, property]) => [
          key,
          buildFakeValue(property, `${seed}/${name}`, key),
        ]),
      );
    case 'array':
      // The longest list allowed: an index into it that respects its own maximum always exists
      return Array.from({ length: node.maxItems ?? node.minItems }, (_, index) =>
        buildFakeValue(node.items, `${seed}/${name}`, `${name} ${(index + 1).toString()}`),
      );
    case 'string':
      return node.enum ? node.enum[hash % node.enum.length] : `Fake ${name}`;
    case 'integer':
    case 'number':
      return node.minimum + (hash % (node.maximum - node.minimum + 1));
    case 'boolean':
      return hash % 2 === 0;
  }
}

function hashToInteger(text: string): number {
  return createHash('sha256').update(text).digest().readUInt32BE();
}
