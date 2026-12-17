import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  UNKNOWN_POSITION_LOG,
  VOYAGE_END,
  VOYAGE_LEGS,
  VOYAGE_START,
  buildRouteSvgPath,
  clampProgress,
  computeKnots,
  computeScrollProgress,
  getVoyageLeg,
  interpolateCoordinates,
} from "../utils/voyage.js";

describe("clampProgress", () => {
  it("clamps numbers to [0, 1] and defaults non-finite values to 0", () => {
    assert.equal(clampProgress(0), 0);
    assert.equal(clampProgress(0.42), 0.42);
    assert.equal(clampProgress(1), 1);
    assert.equal(clampProgress(-0.5), 0);
    assert.equal(clampProgress(1.8), 1);
    assert.equal(clampProgress(Number.NaN), 0);
    assert.equal(clampProgress(Number.POSITIVE_INFINITY), 0);
    assert.equal(clampProgress(undefined), 0);
  });
});

describe("computeScrollProgress", () => {
  it("normalizes scroll offset against scrollable document height", () => {
    assert.equal(computeScrollProgress(0, 2000, 1000), 0);
    assert.equal(computeScrollProgress(500, 2000, 1000), 0.5);
    assert.equal(computeScrollProgress(1000, 2000, 1000), 1);
    assert.equal(computeScrollProgress(1500, 2000, 1000), 1);
    assert.equal(computeScrollProgress(-50, 2000, 1000), 0);
  });

  it("returns 0 when document is not taller than viewport or inputs are invalid", () => {
    assert.equal(computeScrollProgress(100, 800, 1000), 0);
    assert.equal(computeScrollProgress(100, 1000, 1000), 0);
    assert.equal(computeScrollProgress(Number.NaN, 2000, 1000), 0);
  });
});

describe("interpolateCoordinates", () => {
  it("interpolates Mumbai to Hoboken endpoints and midpoint accurately", () => {
    const start = interpolateCoordinates(0);
    assert.equal(start.lat, VOYAGE_START.lat);
    assert.equal(start.lon, VOYAGE_START.lon);
    assert.equal(start.formatted, "19.0760° N, 72.8777° E");
    assert.equal(start.shortFormatted, "· 19.08°N 72.88°E");

    const end = interpolateCoordinates(1);
    assert.equal(end.lat, VOYAGE_END.lat);
    assert.equal(end.lon, VOYAGE_END.lon);
    assert.equal(end.formatted, "40.7440° N, 74.0324° W");
    assert.equal(end.shortFormatted, "· 40.74°N 74.03°W");

    const mid = interpolateCoordinates(0.5);
    assert.equal(mid.formatted, "29.9100° N, 0.5773° W");
  });

  it("handles southern and western hemispheres and clamps out-of-range progress", () => {
    const southWest = interpolateCoordinates(1, { lat: 10, lon: 10 }, { lat: -12.3456, lon: -45.6789 });
    assert.equal(southWest.formatted, "12.3456° S, 45.6789° W");
    assert.equal(southWest.shortFormatted, "· 12.35°S 45.68°W");

    assert.equal(interpolateCoordinates(-2).formatted, interpolateCoordinates(0).formatted);
    assert.equal(interpolateCoordinates(3).formatted, interpolateCoordinates(1).formatted);
  });
});

describe("getVoyageLeg", () => {
  it("selects each voyage leg across progress intervals and docked threshold", () => {
    assert.equal(getVoyageLeg(0, 0), VOYAGE_LEGS[0]);
    assert.equal(getVoyageLeg(0.19, 0.19), VOYAGE_LEGS[0]);
    assert.equal(getVoyageLeg(0.2, 0.2), VOYAGE_LEGS[1]);
    assert.equal(getVoyageLeg(0.4, 0.4), VOYAGE_LEGS[2]);
    assert.equal(getVoyageLeg(0.6, 0.6), VOYAGE_LEGS[3]);
    assert.equal(getVoyageLeg(0.8, 0.8), VOYAGE_LEGS[4]);
    assert.equal(getVoyageLeg(0.985, 0.985), VOYAGE_LEGS[4]);
    assert.equal(getVoyageLeg(0.85, 0.99), VOYAGE_LEGS[5]);
    assert.equal(getVoyageLeg(1, 1), VOYAGE_LEGS[5]);
  });
});

describe("computeKnots", () => {
  it("computes clamped speed in knots and guards against zero or invalid elapsed time", () => {
    assert.equal(computeKnots(0.2, 0.2, 16), 0);
    assert.ok(Math.abs(computeKnots(0.1, 0.105, 100) - 3) < 1e-9);
    assert.equal(computeKnots(0, 1, 16), 30);
    assert.equal(computeKnots(0, 0.0001, 0), 6);
    assert.equal(computeKnots(Number.NaN, 0.5, 16), 0);
    assert.equal(computeKnots(0, 0.5, Number.NaN), 0);
  });
});

describe("buildRouteSvgPath", () => {
  it("returns empty string for fewer than 2 points", () => {
    assert.equal(buildRouteSvgPath([]), "");
    assert.equal(buildRouteSvgPath([{ x: 10, y: 20 }]), "");
    assert.equal(buildRouteSvgPath(null), "");
  });

  it("builds a smooth cubic Bezier path across multiple waypoints", () => {
    const d = buildRouteSvgPath([
      { x: 100, y: 100 },
      { x: 220, y: 300 },
      { x: 140, y: 500 },
    ]);

    assert.ok(d.startsWith("M 100 100 C "));
    assert.equal(d.match(/ C /g)?.length, 2);
    assert.equal(d.split(" C ").length, 3);
    assert.ok(d.endsWith("140 500"));
  });

  it("exposes expected unknown position fallback copy", () => {
    assert.equal(UNKNOWN_POSITION_LOG.coords, "POSITION UNKNOWN");
    assert.equal(UNKNOWN_POSITION_LOG.progressPercent, "0%");
  });
});
