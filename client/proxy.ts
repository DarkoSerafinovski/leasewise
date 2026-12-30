import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { canOpenPartnerPage, getHomePath, isClientRole } from "./lib/roles";

/**
 * Next 16 `proxy` (bivši `middleware`): samo UX preusmeravanja po prisustvu
 * httpOnly cookie-ja `token` i UI cookie-ja `role`. Prava autorizacija je uvek
 * na backendu (JwtAuthGuard + RolesGuard); ovde se token ne čita niti dekodira.
 * JWT u cookie-ju može biti istekao: njega obnavlja `lib/api.ts`, a ne `proxy`.
 */
const GUEST_ONLY_ROUTES = ["/login", "/register"];

// Samo admin.
const ADMIN_PREFIXES = ["/admin"];

// Zaposleni u banci, lizing kući ili auto-salonu.
const PARTNER_PREFIXES = ["/partner"];

// Klijenti (individual ili business). Stranice po ulozi ne postoje: razlike
// između fizičkih i pravnih lica se prikazuju unutar istih stranica.
const USER_PREFIXES = ["/dashboard", "/simulations"];

// Svi ulogovani, bez obzira na ulogu.
const SHARED_PROTECTED_PREFIXES = ["/assets"];

const matchesPrefix = (pathname: string, prefixes: string[]) =>
  prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const userRole = request.cookies.get("role")?.value;

  const isGuestRoute = GUEST_ONLY_ROUTES.includes(pathname);
  const isAdminRoute = matchesPrefix(pathname, ADMIN_PREFIXES);
  const isUserRoute = matchesPrefix(pathname, USER_PREFIXES);
  const isPartnerRoute = matchesPrefix(pathname, PARTNER_PREFIXES);
  const isProtectedRoute =
    isAdminRoute ||
    isPartnerRoute ||
    isUserRoute ||
    matchesPrefix(pathname, SHARED_PROTECTED_PREFIXES);

  // 1. Neulogovan korisnik na zaštićenoj ruti -> login (uz povratnu adresu).
  if (!token && isProtectedRoute) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  if (token) {
    // 2. Ulogovan korisnik na /login ili /register -> svoj početni ekran.
    if (isGuestRoute) {
      return redirectToDefaultDashboard(userRole, request.url);
    }

    // 3. Pogrešna uloga za rutu -> svoj početni ekran.
    if (isAdminRoute && userRole !== "admin") {
      return redirectToDefaultDashboard(userRole, request.url);
    }
    if (isPartnerRoute && !canOpenPartnerPage(userRole, pathname)) {
      return redirectToDefaultDashboard(userRole, request.url);
    }
    // Bez `role` cookie-ja se ne preusmerava (inače /dashboard -> /dashboard
    // petlja); backend i dalje odbija zahteve bez prava.
    if (isUserRoute && userRole && !isClientRole(userRole)) {
      return redirectToDefaultDashboard(userRole, request.url);
    }
  }

  return NextResponse.next();
}

function redirectToDefaultDashboard(role: string | undefined, baseUrl: string) {
  return NextResponse.redirect(new URL(getHomePath(role), baseUrl));
}

// Sve rute osim API-ja, Next statike/slika i fajlova sa ekstenzijom.
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)",
  ],
};
