export const MAX_EMAIL_LENGTH = 254;
const MAX_LOCAL_LENGTH = 64;
const MAX_DOMAIN_LENGTH = 253;
const MAX_LABEL_LENGTH = 63;

/**
 * Validates whether the provided value is a syntactically valid email address.
 *
 * @param {unknown} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (typeof email !== "string") return false;
  if (email.length === 0 || email.length > MAX_EMAIL_LENGTH) return false;
  if (/\s/.test(email)) return false;

  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) return false;

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  if (local.length > MAX_LOCAL_LENGTH || domain.length === 0 || domain.length > MAX_DOMAIN_LENGTH) {
    return false;
  }
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2) return false;

  for (const label of labels) {
    if (
      label.length === 0 ||
      label.length > MAX_LABEL_LENGTH ||
      label.startsWith("-") ||
      label.endsWith("-") ||
      !/^[\p{L}\p{N}-]+$/u.test(label)
    ) {
      return false;
    }
  }

  const tld = labels[labels.length - 1];
  return /^[\p{L}0-9-]{2,}$/u.test(tld) && !/^\d+$/.test(tld);
}