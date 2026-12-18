import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 1. Definicija ruta pomoću prefiksa (zamenjuje ogromne nizove)
const GUEST_ONLY_ROUTES = ["/login", "/register"];

// Rute dostupne isključivo sa konkretnim ulogama
const ADMIN_PREFIXES = ["/admin"];
const BUSINESS_PREFIXES = ["/business"];
const INDIVIDUAL_PREFIXES = ["/individual"];

// Rute koje vide obavezno ulogovani korisnici sa ulogom 'individual' ILI 'business'
const USER_PREFIXES = ["/dashboard", "/simulations"];

// Rute za SVE ulogovane korisnike bez obzira na ulogu (npr. /account, /settings...)
const SHARED_PROTECTED_PREFIXES: string[] = [
  "/assets",
  // Dodaj po potrebi, npr. "/settings"
];

// Pomoćna funkcija koja proverava da li pathname počinje nekim od prefiksa
const matchesPrefix = (pathname: string, prefixes: string[]) =>
  prefixes.some(
    (prefix) =>
      prefix !== "" &&
      (pathname === prefix || pathname.startsWith(`${prefix}/`)),
  );

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const userRole = request.cookies.get("role")?.value;

  // Izračunavanje tipa trenutne rute
  const isGuestRoute = GUEST_ONLY_ROUTES.some((route) => pathname === route);
  const isAdminRoute = matchesPrefix(pathname, ADMIN_PREFIXES);
  const isBusinessRoute = matchesPrefix(pathname, BUSINESS_PREFIXES);
  const isIndividualRoute = matchesPrefix(pathname, INDIVIDUAL_PREFIXES);
  const isUserRoute = matchesPrefix(pathname, USER_PREFIXES);
  const isSharedProtectedRoute = matchesPrefix(
    pathname,
    SHARED_PROTECTED_PREFIXES,
  );

  // Da li je ruta uopšte zaštićena (traži ulogovanog korisnika)
  const isProtectedRoute =
    isAdminRoute ||
    isBusinessRoute ||
    isIndividualRoute ||
    isUserRoute ||
    isSharedProtectedRoute;

  // ----------------------------------------------------
  // LOGIKA PREUSMERAVANJA
  // ----------------------------------------------------

  // Pravilo 1: Ako NIJE ulogovan, a pokušava da pristupi bilo kojoj zaštićenoj ruti
  if (!token && isProtectedRoute) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Pravilo 2: Ako JE ulogovan, a ide na guest-only rute (/login, /register)
  if (token && isGuestRoute) {
    return redirectToDefaultDashboard(userRole, request.url);
  }

  // Pravilo 3: Provera dozvola po ulogama (Samo za ulogovane)
  if (token) {
    // Admin rute -> Samo "admin"
    if (isAdminRoute && userRole !== "admin") {
      return redirectToDefaultDashboard(userRole, request.url);
    }

    // Business rute -> Samo "business"
    if (isBusinessRoute && userRole !== "business") {
      return redirectToDefaultDashboard(userRole, request.url);
    }

    // Individual rute -> Samo "individual"
    if (isIndividualRoute && userRole !== "individual") {
      return redirectToDefaultDashboard(userRole, request.url);
    }

    // User rute (/dashboard...) -> Samo "individual" ILI "business"
    if (isUserRoute && userRole !== "individual" && userRole !== "business") {
      return redirectToDefaultDashboard(userRole, request.url);
    }
  }

  // Ako je ruta javna ili ima odgovarajuća prava, pusti zahtev dalje
  return NextResponse.next();
}

function redirectToDefaultDashboard(role: string | undefined, baseUrl: string) {
  if (role === "admin") {
    return NextResponse.redirect(new URL("/admin", baseUrl));
  }
  // I za business i za individual (i sve ostale sa rola-om) vodimo na /dashboard
  return NextResponse.redirect(new URL("/dashboard", baseUrl));
}

// KLJUČNA STVAR: Matcher koji hvata SVE rute osim statičkih fajlova i API-ja
export const config = {
  matcher: [
    /*
     * Obuhvata sve rute osim:
     * - api ruta
     * - _next/static (statički resursi)
     * - _next/image (optimizacija slika)
     * - favicon.ico, sitemap.xml, robots.txt
     * - slika/fajlova koji imaju ekstenziju (.png, .jpg, .svg, itd.)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)",
  ],
};
