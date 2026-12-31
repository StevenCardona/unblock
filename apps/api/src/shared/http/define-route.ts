import type { Request, RequestHandler, Response, Router } from 'express';
import type { z } from 'zod';

import { registerOpenApiRoute } from '@/openapi';
import { validationFailed } from '@/shared/errors/app-error';

import type { ActorOf, RouteAccess } from './access.ts';
import { applyRateLimit } from './rate-limit-policies.ts';
import { readRequestId } from './request-id.ts';
import { resolveActor } from './resolve-actor.ts';

type SuccessStatus = 200 | 201 | 202 | 204;

export type RequestSchemas = { params?: z.ZodObject; query?: z.ZodObject; body?: z.ZodType };

type NoRequestSchemas = { params?: never; query?: never; body?: never };

/** Response schema per status; `null` for a status without body (204). */
export type ResponseSchemas = Partial<Record<SuccessStatus, z.ZodType | null>>;

type ParsedPart<Schema> = Schema extends z.ZodType ? z.output<Schema> : undefined;

type RouteInput<Access extends RouteAccess, Schemas extends RequestSchemas> = {
  actor: ActorOf<Access>;
  params: ParsedPart<Schemas['params']>;
  query: ParsedPart<Schemas['query']>;
  body: ParsedPart<Schemas['body']>;
  requestId: string;
};

type RouteResult<Responses extends ResponseSchemas> = {
  [Status in keyof Responses]: Responses[Status] extends z.ZodType
    ? { status: Status; body: z.input<Responses[Status]> }
    : { status: Status };
}[keyof Responses];

export type RouteDefinition<
  Access extends RouteAccess,
  Schemas extends RequestSchemas,
  Responses extends ResponseSchemas,
> = {
  method: 'get' | 'post' | 'put' | 'patch' | 'delete';
  path: `/${string}`;
  summary: string;
  tags: string[];
  access: Access;
  rateLimit: RequestHandler | 'none';
  request?: Schemas;
  responses: Responses;
  handler(
    input: RouteInput<Access, Schemas>,
  ): Promise<RouteResult<NoInfer<Responses>>> | RouteResult<NoInfer<Responses>>;
};

/** Declares an endpoint: OpenAPI, access, rate limit, input validation, handler and response validation (http.md §3). */
export function defineRoute<
  Access extends RouteAccess,
  Responses extends ResponseSchemas,
  Schemas extends RequestSchemas = NoRequestSchemas,
>(router: Router, route: RouteDefinition<Access, Schemas, Responses>): void {
  registerOpenApiRoute(route);

  router[route.method](route.path, async (request, response) => {
    const actor = await resolveActor(route.access, request, response);

    if (route.rateLimit !== 'none') {
      await applyRateLimit(route.rateLimit, request, response);
    }

    const requestParts = parseRequest(route.request ?? {}, request);
    // The parts were just validated with the schemas this type is inferred from
    const input = { actor, ...requestParts, requestId: readRequestId(response) } as RouteInput<Access, Schemas>;
    const result = await route.handler(input);

    sendResult(route.responses, result as SentResult, response);
  });
}

function parseRequest(schemas: RequestSchemas, request: Request) {
  const params = schemas.params?.safeParse(request.params);
  const query = schemas.query?.safeParse(request.query);
  const body = schemas.body?.safeParse(request.body);
  const issues = [params, query, body].flatMap((parsedPart) => parsedPart?.error?.issues ?? []);

  if (issues.length > 0) {
    const fields = issues.map((issue) => ({ path: issue.path.join('.'), code: issue.code }));

    throw validationFailed('request.invalid', fields);
  }

  return { params: params?.data, query: query?.data, body: body?.data };
}

type SentResult = { status: SuccessStatus; body?: unknown };

/** Parsing the body drops every field the contract does not declare, so internal columns never leak. */
function sendResult(responses: ResponseSchemas, result: SentResult, response: Response): void {
  const responseSchema = responses[result.status];

  response.status(result.status);

  if (!responseSchema) {
    response.end();
    return;
  }

  response.json(responseSchema.parse(result.body));
}
