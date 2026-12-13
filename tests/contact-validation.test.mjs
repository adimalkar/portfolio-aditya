import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isValidEmail } from "../utils/check-email.js";
import { normalizeContactInput, validateContactInput } from "../utils/contact-validation.js";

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
