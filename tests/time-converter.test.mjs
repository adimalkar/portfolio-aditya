import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { timeConverter } from "../utils/time-converter.js";

const BASE = Date.parse("2026-12-25T12:00:00.000Z");
const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe("timeConverter", () => {
  it("formats past timestamps across all relative time units", () => {
    assert.equal(timeConverter(new Date(BASE - 1 * SEC).toISOString(), BASE), "1 second ago");
    assert.equal(timeConverter(new Date(BASE - 45 * SEC).toISOString(), BASE), "45 seconds ago");
    assert.equal(timeConverter(new Date(BASE - 1 * MIN).toISOString(), BASE), "1 minute ago");
    assert.equal(timeConverter(new Date(BASE - 15 * MIN).toISOString(), BASE), "15 minutes ago");
    assert.equal(timeConverter(new Date(BASE - 1 * HOUR).toISOString(), BASE), "1 hour ago");
    assert.equal(timeConverter(new Date(BASE - 5 * HOUR).toISOString(), BASE), "5 hours ago");
    assert.equal(timeConverter(new Date(BASE - 1 * DAY).toISOString(), BASE), "yesterday");
    assert.equal(timeConverter(new Date(BASE - 12 * DAY).toISOString(), BASE), "12 days ago");
    assert.equal(timeConverter(new Date(BASE - 30 * DAY).toISOString(), BASE), "last month");
    assert.equal(timeConverter(new Date(BASE - 90 * DAY).toISOString(), BASE), "3 months ago");
    assert.equal(timeConverter(new Date(BASE - 365 * DAY).toISOString(), BASE), "last year");
    assert.equal(timeConverter(new Date(BASE - 800 * DAY).toISOString(), BASE), "2 years ago");
  });

  it("formats future timestamps with appropriate units instead of seconds", () => {
    assert.equal(timeConverter(new Date(BASE + 30 * SEC).toISOString(), BASE), "in 30 seconds");
    assert.equal(timeConverter(new Date(BASE + 2 * MIN).toISOString(), BASE), "in 2 minutes");
    assert.equal(timeConverter(new Date(BASE + 3 * HOUR).toISOString(), BASE), "in 3 hours");
    assert.equal(timeConverter(new Date(BASE + 1 * DAY).toISOString(), BASE), "tomorrow");
    assert.equal(timeConverter(new Date(BASE + 2 * DAY).toISOString(), BASE), "in 2 days");
    assert.equal(timeConverter(new Date(BASE + 30 * DAY).toISOString(), BASE), "next month");
    assert.equal(timeConverter(new Date(BASE + 365 * DAY).toISOString(), BASE), "next year");
    assert.equal(timeConverter(new Date(BASE + 800 * DAY).toISOString(), BASE), "in 2 years");
  });

  it("prevents 360-364 day offsets from collapsing to 'this year'", () => {
    for (const days of [330, 359, 360, 361, 364]) {
      assert.equal(timeConverter(BASE - days * DAY, BASE), "11 months ago");
      assert.equal(timeConverter(BASE + days * DAY, BASE), "in 11 months");
    }
    assert.equal(timeConverter(BASE - 365 * DAY, BASE), "last year");
    assert.equal(timeConverter(BASE + 365 * DAY, BASE), "next year");
  });

  it("returns 'now' for zero and sub-second differences in either direction", () => {
    assert.equal(timeConverter(BASE, BASE), "now");
    assert.equal(timeConverter(BASE - 500, BASE), "now");
    assert.equal(timeConverter(BASE + 500, BASE), "now");
  });

  it("accepts Date instances, numeric timestamps (including epoch 0), and trimmed strings", () => {
    assert.equal(timeConverter(new Date(BASE - 2 * HOUR), new Date(BASE)), "2 hours ago");
    assert.equal(timeConverter(`  ${new Date(BASE - 2 * DAY).toISOString()}  `, BASE), "2 days ago");
    assert.equal(timeConverter(0, 5 * DAY), "5 days ago");
  });

  it("returns an empty string for invalid, empty, or non-timestamp inputs", () => {
    const invalidInputs = [
      undefined,
      null,
      "",
      "   ",
      "not-a-date",
      false,
      true,
      {},
      [],
      new Date("invalid"),
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
    ];
    for (const value of invalidInputs) {
      assert.equal(timeConverter(value, BASE), "", `expected empty string for ${String(value)}`);
    }
    assert.equal(timeConverter(BASE, "invalid-now"), "");
    assert.equal(timeConverter(BASE, null), "");
  });
});
