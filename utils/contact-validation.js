import { isValidEmail } from "./check-email.js";

/**
 * Trims contact form fields into a normalized payload object.
 *
 * @param {{ name?: unknown, email?: unknown, message?: unknown }} [input]
 * @returns {{ name: string, email: string, message: string }}
 */
export function normalizeContactInput(input = {}) {
  const safeInput = input && typeof input === "object" ? input : {};
  return {
    name: typeof safeInput.name === "string" ? safeInput.name.trim() : "",
    email: typeof safeInput.email === "string" ? safeInput.email.trim() : "",
    message: typeof safeInput.message === "string" ? safeInput.message.trim() : "",
  };
}

/**
 * Validates contact form fields and returns sanitized values plus field error flags.
 * Format errors are only flagged for non-empty emails so blank fields report `required`.
 *
 * @param {{ name?: unknown, email?: unknown, message?: unknown }} [input]
 * @returns {{
 *   sanitized: { name: string, email: string, message: string },
 *   errors: { email: boolean, required: boolean },
 *   isValid: boolean
 * }}
 */
export function validateContactInput(input) {
  const sanitized = normalizeContactInput(input);
  const required = !sanitized.name || !sanitized.email || !sanitized.message;
  const email = sanitized.email.length > 0 && !isValidEmail(sanitized.email);

  return {
    sanitized,
    errors: { email, required },
    isValid: !required && !email,
  };
}
