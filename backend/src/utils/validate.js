import { AppError } from "./AppError.js";

/** Returns the cleaned input, or refuses the request with the first problem. */
export function validate(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  throw new AppError(400, "INVALID_INPUT", result.error.issues[0].message);
}
