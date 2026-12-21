import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  resolveNavHref,
  resolveScopedValue,
  toggleScopedMenu,
} from "../utils/nav-state.js";

describe("resolveScopedValue", () => {
  it("returns the stored value when pathname matches", () => {
    assert.equal(resolveScopedValue({ pathname: "/", value: true }, "/", false), true);
    assert.equal(resolveScopedValue({ pathname: "/", value: "projects" }, "/", ""), "projects");
  });

  it("resets to fallback when pathname changes", () => {
    assert.equal(resolveScopedValue({ pathname: "/", value: true }, "/missing", false), false);
    assert.equal(resolveScopedValue({ pathname: "/", value: "projects" }, "/missing", ""), "");
  });

  it("handles null, undefined, and non-object state safely", () => {
    assert.equal(resolveScopedValue(null, "/", false), false);
    assert.equal(resolveScopedValue(undefined, "/", "none"), "none");
    assert.equal(resolveScopedValue("invalid", "/", ""), "");
  });

  it("preserves explicit falsy values when pathname matches", () => {
    assert.equal(resolveScopedValue({ pathname: "/", value: false }, "/", true), false);
    assert.equal(resolveScopedValue({ pathname: "/", value: "" }, "/", "about"), "");
    assert.equal(resolveScopedValue({ pathname: "/", value: 0 }, "/", 5), 0);
  });
});

describe("toggleScopedMenu", () => {
  it("toggles menu state on the same pathname", () => {
    const opened = toggleScopedMenu({ pathname: "/", value: false }, "/");
    assert.deepEqual(opened, { pathname: "/", value: true });

    const closed = toggleScopedMenu(opened, "/");
    assert.deepEqual(closed, { pathname: "/", value: false });
  });

  it("opens from closed instead of inheriting stale open state on a new pathname", () => {
    const staleOpen = { pathname: "/", value: true };
    assert.deepEqual(toggleScopedMenu(staleOpen, "/404"), {
      pathname: "/404",
      value: true,
    });
  });

  it("handles empty or invalid prior state", () => {
    assert.deepEqual(toggleScopedMenu(undefined, "/"), { pathname: "/", value: true });
    assert.deepEqual(toggleScopedMenu(null, "/about"), { pathname: "/about", value: true });
  });
});

describe("resolveNavHref", () => {
  it("keeps hash anchors on the home route", () => {
    assert.equal(resolveNavHref("#projects", true), "#projects");
    assert.equal(resolveNavHref("#hero", true, { isBrand: true }), "#hero");
  });

  it("prefixes section anchors with / and points brand link to / off the home route", () => {
    assert.equal(resolveNavHref("#projects", false), "/#projects");
    assert.equal(resolveNavHref("#contact", false), "/#contact");
    assert.equal(resolveNavHref("#hero", false, { isBrand: true }), "/");
  });
});
