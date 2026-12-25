/** Ends an exhaustive switch: a new union member breaks the build where it is not handled. */
export function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${JSON.stringify(value)}`);
}
