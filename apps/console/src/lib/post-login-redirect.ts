const ALLOWED_REDIRECT_PATHS = ["/", "/forms", "/templates", "/account", "/accept-invitation"] as const;

export type AccessSearch = {
  redirect?: string;
};

export function isSafePostLoginRedirect(redirectTo?: string) {
  if (!redirectTo?.startsWith("/") || redirectTo.startsWith("//")) {
    return false;
  }

  const pathname = redirectTo.split("?")[0] ?? redirectTo;

  return ALLOWED_REDIRECT_PATHS.some(
    (allowed) =>
      pathname === allowed ||
      (allowed !== "/" && pathname.startsWith(`${allowed}/`)),
  );
}

export function getPostLoginRedirectPath(redirectTo?: string, fallback = "/") {
  return isSafePostLoginRedirect(redirectTo) ? redirectTo! : fallback;
}
