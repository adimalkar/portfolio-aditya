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

const DEFAULT_ERROR_MAX_LENGTH = 80;

function safeToString(value) {
  if (typeof value === "string") return value;
  if (value == null) return "";
  if (typeof value === "symbol") return value.description || "";
  if (typeof value === "object") {
    const toStr = value.toString;
    if (typeof toStr !== "function" || toStr === Object.prototype.toString) {
      return "";
    }
  }
  try {
    return String(value);
  } catch {
    return "";
  }
}

/**
 * Formats an EmailJS/network rejection into a safe, single-line error message.
 * Avoids throwing on non-string `text`/`message` properties or null-prototype objects
 * and omits generic `[object Object]` output when no readable message exists.
 *
 * @param {unknown} err
 * @param {number} [maxLength=80]
 * @returns {string}
 */
export function formatSendError(err, maxLength = DEFAULT_ERROR_MAX_LENGTH) {
  let raw = "";
  if (err && typeof err === "object") {
    const text = safeToString(err.text).trim();
    const message = safeToString(err.message).trim();
    raw = text || message || safeToString(err);
  } else {
    raw = safeToString(err);
  }

  const normalized = raw.replace(/\s+/g, " ").trim();
  const limit = Number.isFinite(maxLength)
    ? Math.max(0, Math.floor(maxLength))
    : DEFAULT_ERROR_MAX_LENGTH;

  return normalized.slice(0, limit);
}
