import { OpenAPIRegistry, OpenApiGeneratorV31, type ResponseConfig } from '@asteasolutions/zod-to-openapi';
import { problemSchema } from '@unblock/contracts/common/problem';
import type { z } from 'zod';

import type { RequestSchemas, ResponseSchemas } from '@/shared/http/define-route';

type OpenApiRoute = {
  method: 'get' | 'post' | 'put' | 'patch' | 'delete';
  path: string;
  summary: string;
  tags: string[];
  request?: RequestSchemas;
  responses: ResponseSchemas;
};

const openApiRegistry = new OpenAPIRegistry();

export function registerOpenApiRoute(route: OpenApiRoute): void {
  const { params, query, body } = route.request ?? {};
  const responses: Record<string, ResponseConfig> = { default: describeJson('Problem', problemSchema) };

  for (const [status, responseSchema] of Object.entries(route.responses)) {
    responses[status] = responseSchema ? describeJson('Success', responseSchema) : { description: 'No content' };
  }

  openApiRegistry.registerPath({
    method: route.method,
    path: route.path.replaceAll(/:(\w+)/g, '{$1}'),
    summary: route.summary,
    tags: route.tags,
    request: {
      ...(params && { params }),
      ...(query && { query }),
      ...(body && { body: describeJson('Request body', body) }),
    },
    responses,
  });
}

/** OpenAPI 3.1 document of every route declared so far. */
export function generateOpenApiDocument(version: string) {
  const generator = new OpenApiGeneratorV31(openApiRegistry.definitions);

  return generator.generateDocument({ openapi: '3.1.0', info: { title: 'Unblock API', version } });
}

function describeJson(description: string, schema: z.ZodType) {
  return { description, content: { 'application/json': { schema } } };
}
