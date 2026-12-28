import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_EMAIL_LENGTH, isValidEmail } from "../utils/check-email.js";
import {
  formatSendError,
  normalizeContactInput,
  validateContactInput,
} from "../utils/contact-validation.js";

describe("isValidEmail", () => {
  it("accepts standard and complex valid email addresses", () => {
    const valid = [
      "jane@example.com",
      "first.last+tag@sub.example.co.uk",
      "user_123@my-domain.io",
      "a@b.co",
      "user@xn--bcher-kva.example",
    ];
    for (const email of valid) {
      assert.equal(isValidEmail(email), true, `expected ${email} to be valid`);
    }
  });

  it("rejects non-strings, empty values, and whitespace", () => {
    const invalid = [
      "",
      "   ",
      null,
      undefined,
      12345,
      {},
      " jane@example.com",
      "jane@example.com ",
      "ja ne@example.com",
    ];
    for (const email of invalid) {
      assert.equal(isValidEmail(email), false, `expected ${String(email)} to be invalid`);
    }
  });

  it("rejects malformed local parts and domains", () => {
    const invalid = [
      "plainaddress",
      "@example.com",
      "jane@",
      "jane@@example.com",
      "jane@example",
      "jane@.com",
      "jane@example.",
      "jane@example..com",
      ".jane@example.com",
      "jane.@example.com",
      "ja..ne@example.com",
      "jane@-example.com",
      "jane@example-.com",
      "jane@example.c",
      "jane@123.456",
      "jane@bad_domain.com",
      "jane@bad!domain.com",
    ];
    for (const email of invalid) {
      assert.equal(isValidEmail(email), false, `expected ${email} to be invalid`);
    }
  });

  it("enforces RFC length limits", () => {
    const longLocal = `${"a".repeat(65)}@example.com`;
    const longDomain = `a@${"b".repeat(64)}.com`;
    const longTotal = `${"a".repeat(64)}@${"b".repeat(190)}.com`;

    assert.equal(isValidEmail(longLocal), false);
    assert.equal(isValidEmail(longDomain), false);
    assert.equal(isValidEmail(longTotal), false);

    assert.equal(MAX_EMAIL_LENGTH, 254);
    const validOver100 = `${"a".repeat(50)}@${"b".repeat(50)}.${"c".repeat(15)}.com`;
    assert.ok(validOver100.length > 100 && validOver100.length <= MAX_EMAIL_LENGTH);
    assert.equal(isValidEmail(validOver100), true);

    const exactMax = `${"a".repeat(64)}@${"b".repeat(61)}.${"c".repeat(61)}.${"d".repeat(61)}.com`;
    assert.equal(exactMax.length, MAX_EMAIL_LENGTH);
    assert.equal(isValidEmail(exactMax), true);

    const overMax = `${"a".repeat(64)}@${"b".repeat(62)}.${"c".repeat(61)}.${"d".repeat(61)}.com`;
    assert.equal(overMax.length, MAX_EMAIL_LENGTH + 1);
    assert.equal(isValidEmail(overMax), false);
  });
});

describe("formatSendError", () => {
  it("normalizes whitespace and truncates string and Error messages", () => {
    assert.equal(formatSendError("  Service\n  unavailable  "), "Service unavailable");
    assert.equal(formatSendError(new Error("Request timed out")), "Request timed out");
    assert.equal(formatSendError("x".repeat(120)).length, 80);
    assert.equal(formatSendError("abcdefghij", 5), "abcde");
  });

  it("extracts EmailJS text, falls back to message, and handles non-string values safely", () => {
    assert.equal(formatSendError({ status: 400, text: "The public key is invalid" }), "The public key is invalid");
    assert.equal(formatSendError({ text: "   ", message: "Network down" }), "Network down");
    assert.equal(formatSendError({ status: 500, text: 500 }), "500");
    assert.equal(formatSendError({ message: 403 }), "403");
    assert.equal(formatSendError(502), "502");
    assert.equal(formatSendError(Symbol("boom")), "boom");
  });

  it("returns empty string for nullish values, plain objects without messages, and throwing toString", () => {
    assert.equal(formatSendError(null), "");
    assert.equal(formatSendError(undefined), "");
    assert.equal(formatSendError({}), "");
    assert.equal(formatSendError({ status: 500 }), "");
    assert.equal(formatSendError({ text: { nested: true } }), "");
    assert.equal(formatSendError(Object.create(null)), "");
    assert.equal(
      formatSendError({
        toString() {
          throw new Error("cannot stringify");
        },
      }),
      ""
    );
  });

  it("handles zero, negative, and non-finite maxLength values", () => {
    assert.equal(formatSendError("Error occurred", 0), "");
    assert.equal(formatSendError("Error occurred", -5), "");
    assert.equal(formatSendError("a".repeat(100), Number.NaN).length, 80);
  });
});

describe("normalizeContactInput", () => {
  it("trims string fields and defaults missing or non-string fields", () => {
    assert.deepEqual(
      normalizeContactInput({
        name: "  Jane Doe  ",
        email: "\tjane@example.com\n",
        message: "  Hello there!  ",
      }),
      {
        name: "Jane Doe",
        email: "jane@example.com",
        message: "Hello there!",
      }
    );

    assert.deepEqual(normalizeContactInput({ name: 42, email: null }), {
      name: "",
      email: "",
      message: "",
    });
    assert.deepEqual(normalizeContactInput(undefined), {
      name: "",
      email: "",
      message: "",
    });
  });
});

describe("validateContactInput", () => {
  it("accepts valid input and returns sanitized fields", () => {
    const result = validateContactInput({
      name: "  Cpt. Jane Doe ",
      email: " jane@example.com ",
      message: " Ready to sail. ",
    });

    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, { email: false, required: false });
    assert.deepEqual(result.sanitized, {
      name: "Cpt. Jane Doe",
      email: "jane@example.com",
      message: "Ready to sail.",
    });
  });

  it("rejects whitespace-only fields as required errors without spurious email error", () => {
    const result = validateContactInput({
      name: "   ",
      email: "   ",
      message: "\n\t",
    });

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, { email: false, required: true });
  });

  it("rejects incomplete emails accepted by native HTML5 input[type=email] on submit", () => {
    const result = validateContactInput({
      name: "Jane Doe",
      email: "jane@example",
      message: "Hello",
    });

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, { email: true, required: false });
  });

  it("reports both email and required errors simultaneously when applicable", () => {
    const result = validateContactInput({
      name: "Jane Doe",
      email: "not-an-email",
      message: "   ",
    });

    assert.equal(result.isValid, false);
    assert.deepEqual(result.errors, { email: true, required: true });
  });
});
