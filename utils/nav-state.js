/**
 * Returns the stored value only when it belongs to the active pathname,
 * preventing stale navigation state from leaking across route transitions.
 *
 * @template T
 * @param {{ pathname?: string, value?: T } | null | undefined} state
 * @param {string} pathname
 * @param {T} fallback
 * @returns {T}
 */
export function resolveScopedValue(state, pathname, fallback) {
  if (!state || typeof state !== "object") return fallback;
  return state.pathname === pathname ? state.value : fallback;
}

/**
 * Toggles the mobile navigation menu state scoped to the active pathname.
 * Navigating to a new pathname implicitly starts from closed (`false`).
 *
 * @param {{ pathname?: string, value?: boolean } | null | undefined} state
 * @param {string} pathname
 * @returns {{ pathname: string, value: boolean }}
 */
export function toggleScopedMenu(state, pathname) {
  const isOpen = resolveScopedValue(state, pathname, false);
  return { pathname, value: !isOpen };
}

/**
 * Resolves a section anchor or brand href relative to the current route.
 *
 * @param {string} hash
 * @param {boolean} isHome
 * @param {{ isBrand?: boolean }} [options]
 * @returns {string}
 */
export function resolveNavHref(hash, isHome, { isBrand = false } = {}) {
  if (isHome) return hash;
  return isBrand ? "/" : `/${hash}`;
}
