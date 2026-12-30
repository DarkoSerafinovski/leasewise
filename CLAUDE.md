# LeaseWise

Platforma za simulaciju finansiranja imovine (vozila, nekretnine): lizing/kredit, **self-funding** (rate se pokrivaju iz prinosa investicionog portfolija + cash buffer), TCO (održavanje, osiguranje, amortizacija vrednosti), podobnost finansijskih proizvoda (DTI) i AI izveštaji (Groq LLM → PDF).

## Stack
- **server/**: NestJS 11, TypeORM, PostgreSQL 15, JWT (passport-jwt), class-validator, PDFKit, groq-sdk
- **client/**: Next.js 16 (App Router), React 19, Tailwind 4, axios, TanStack Query 5, react-hook-form, recharts. Next 16 ima breaking izmene, pa pre pisanja koda pročitaj `client/AGENTS.md`.
- **docker-compose.yml**: db (postgres:15), pgadmin, backend (:3000), frontend (:3001)

## Arhitektura (vertical slice)
- Backend: `server/src/modules/<modul>/features/<feature>/` = `*.controller.ts` + `*.handler.ts` + `*.dto.ts`. Entiteti su u `server/src/common/entities`, izuzeci u `common/exceptions`, env šema u `server/src/config/env.validation.ts`.
- Auth: globalni guardovi u `app.module.ts`, redom `JwtAuthGuard` → `RolesGuard`. `@Public()` za javne rute, `@Roles('admin')` itd. za ograničene. **Ne dodavati** `@UseGuards(RolesGuard)` po kontroleru. Uloga se nikad ne prima od klijenta: registracioni endpointi je postavljaju na serveru.
- Sesija: JWT od 15 minuta (cookie `token`) i refresh token (cookie `refresh_token`, putanja `/auth`, `SameSite=Strict`), oba httpOnly. Postavlja ih i briše samo `server/src/modules/auth/auth-cookie.ts`. Nema `Authorization: Bearer` ni tokena u `localStorage`. Frontend šalje cookie preko `withCredentials` (`client/lib/api.ts`). Login ima rate limit (`ThrottlerGuard`, 5/min po IP), CORS origin dolazi iz `CORS_ORIGIN`.
  - Jedna prijava na jednom uređaju je red u `user_sessions` (`modules/sessions`, `SessionsService`). Refresh token je nasumičan, nije JWT, i u bazi je samo SHA-256 heš. Trajanja su u `refresh-token.ts`: 7 dana bez korišćenja, najviše 30 od prijave.
  - `POST /auth/refresh` svaki put daje nov refresh token. Ako se stari pojavi ponovo, briše se cela prijava. Izuzetak je token zamenjen u poslednjih 30 sekundi (`REUSE_GRACE_MS`), jer odgovor može da se izgubi.
  - JWT nosi `sid`, a `JwtStrategy` pri svakom zahtevu proverava da prijava postoji. Zato odjava, promena lozinke i deaktivacija važe odmah: brišu prijave preko `end` / `endAll`. Nova radnja koja odjavljuje korisnika radi isto.
  - Spisak uređaja na „Moj profil“ (`SessionsSection`) su `GET /auth/sessions` i `DELETE /auth/sessions/:id` (`auth/features/sessions`). Čuva se samo naziv (`device-name.ts`, npr. „Chrome, Windows“), bez IP adrese i celog `User-Agent` zaglavlja. `CurrentUser` nosi i `sessionId`.
  - Cookie `token` traje koliko i prijava, iako JWT u njemu ističe ranije, jer `proxy.ts` gleda samo da li postoji.
  - Klijent na 401 obnavlja sesiju i ponavlja zahtev jednom (`lib/api.ts`, `lib/session-refresh.ts`). Obnavljanje je jedno za sve zahteve i sve tabove (`navigator.locks`). Tek kada server odbije refresh, sesija se briše i strana osvežava; bez veze sa serverom korisnik ostaje prijavljen.
- Zaboravljena lozinka i potvrda emaila: `modules/account-links` (`AccountLinksService`) pravi i troši jednokratne linkove, a rute su u `modules/auth/features` (`forgot-password`, `reset-password`, `confirm-email`, `resend-confirmation`).
  - U tabeli `account_tokens` je samo SHA-256 heš. Link se troši jednim `DELETE ... RETURNING` upitom, a nov link poništava stari. Token je u adresi posle `#`, da ne ode u logove. Token i link se nikad ne loguju.
  - `forgot-password` daje isti odgovor i kada nalog ne postoji, i ne čeka slanje. Registracija šalje potvrdu u pozadini, pa ne pada kada email ne radi.
  - Promena na profilu (`POST /auth/change-password`, `features/changePassword`, `PasswordSection`) traži trenutnu lozinku, bez linka na email. Pogrešna trenutna lozinka je 400, a ne 401, jer bi klijent na 401 obnavljao sesiju i ponovio zahtev. Ograničenje je 5/min po korisniku, a ranije poslat link za novu lozinku se briše.
  - Oba načina promene šalju obaveštenje (`notifyPasswordChanged`) i odjavljuju sve uređaje, pa i onaj na kom je lozinka promenjena.
  - Nova lozinka briše sve prijave korisnika. `password_changed_at` je dodatna provera u `JwtStrategy`.
  - `email_confirmed_at` = `null` prikazuje samo podsetnik (`ConfirmEmailNote`) i ništa ne zaključava. Nova lozinka preko linka ujedno potvrđuje adresu.
  - Email ide samo preko `MailService` (`common/mail`, nodemailer). Bez `MAIL_URL` poruke idu u `storage/outbox`. U produkciji su `MAIL_URL`, `MAIL_FROM` i `APP_URL` obavezni.
  - Strane su `/zaboravljena-lozinka`, `/nova-lozinka` i `/potvrda-emaila` (`client/features/account-links`).
- Prijava preko Google-a: `auth/features/google` (OAuth authorization code uz `state` i PKCE, bez dodatne biblioteke) i `client/features/google-login`. Google samo potvrđuje ko je korisnik, a sesija je ista kao posle lozinke.
  - `GET /auth/google` vodi na Google, a `/auth/google/callback` uvek preusmerava: na `/login/google` (prijavljen), `/register/google` (nov korisnik) ili `/login?greska=...`. ID token se čita samo iz odgovora Google-a serveru (`readIdToken`), nikad iz pregledača.
  - Nov korisnik se ne upisuje u bazu dok ne unese ostale podatke. Do tada je potvrda u potpisanom cookie-ju `google_signup` (30 minuta, svoj `audience`), a registracija ide kroz iste handlere (`NewGoogleUser` u `users/new-user.ts`).
  - Povezivanje sa postojećim nalogom (`GoogleLoginHandler`) je samo po `google_id` ili po adresi koju vodi Google (`@gmail.com` ili Workspace). Ako adresa kod nas nije potvrđena, brišu se lozinka, prijave i linkovi, jer je nalog mogao da otvori neko drugi. Administrator se prijavljuje samo lozinkom.
  - `password_hash` može da bude `null`, pa svaka provera lozinke to mora da podnese. `hasPassword` je u `GET /users/me`, a lozinka se tada postavlja preko linka na email.
  - `GOOGLE_CLIENT_ID` i `GOOGLE_CLIENT_SECRET` nisu obavezni. `GOOGLE_CALLBACK_URL` mora da bude isti kod Google-a, a u produkciji je obavezan uz njih.
- IDOR: `assertOwnerOrAdmin(user, ownerId)` (`server/src/common/auth/ownership.ts`) za resurse sa `user_id`, a `AssertPortfolioAccessHandler` za svaki `portfolioId` iz zahteva. Provera ide u kontroler, posle učitavanja resursa (404 ostaje 404, tuđ resurs je 403).
- Finansijska matematika: `server/src/common/finance/loan-math.ts` (anuitet sa 0%, DTI, FV niza rata, ugovorna stopa) i `asset-price.ts` (`total_price` = base + oprema). Rata se **uvek** računa iz nominalne stope (+ indeks kod varijabilnih), i u amortizaciji, simulacijama i DTI-ju. `effective_interest_rate` (EKS) je samo informativna. Nove formule idu ovde, ne kopiraju se po handlerima.
- Rata proizvoda: samo preko `calculateProductInstallment` (`server/src/common/finance/product-installment.ts`). Operativni lizing je zakup: otplaćuje se pad vrednosti (`projectAssetResidualValue`), a vozilo se vraća, pa ta vrednost umanjuje `netBenefit` i ne umanjuje TCO (`tco.vehicleReturned`). Na strani ponuda zakup je posebna grupa, jer mu rata nije uporediva sa otplatom.
- Očekivani prinos instrumenta: samo preko `expectedAnnualReturnPct` (`server/src/common/finance/expected-return.ts`), niži od proseka za 5 i 10 godina. Ne čitati `avg_yield_5y` direktno u obračunu.
- Porez i provizija na ulaganja: samo preko `server/src/common/finance/investment-account.ts` (15% na zaradu pri prodaji, 0,5% na kupovinu i prodaju, uz `transactionFeePct` u zahtevu za simulaciju).
  - Važi i za novac koji bi kupac za keš ulagao. `portfolioProfit`, `finalPortfolioValue` i `netBenefit` su posle poreza i provizije.
  - `investmentCosts` čuva razlaganje. Kada je `null`, simulacija je računata po starim pravilima i izveštaj to piše.
  - `investmentTimeline` je stanje po mesecima. Kolona je `select: false`, pa je vraća samo `GET /simulations/:id` (i svež obračun), a ne lista ni AI prompt. PDF je čita preko `loadMonthlyDetails`.
  - Isto stanje sadrži i „koliko imate“: `common/finance/wealth-timeline.ts` dodaje vrednost vozila, novac kupca za keš, novac uz finansiranje i preostali dug. Razlika na kraju je `netBenefit` umanjen za trošak obrade, što proveravaju testovi. Nov način finansiranja mora da zadrži tu jednakost.
  - „Ako prodate vozilo ranije“ (`common/finance/vehicle-debt.ts`): od kog meseca vrednost vozila do kraja roka pokriva dug, isto uz 10% nižu cenu, i najveći manjak. Čita se iz stanja po mesecima, pa se ne čuva: `vehicleDebt` vraćaju svež obračun i `GET /simulations/:id`. Kod zakupa je `null`. Prikaz je `VehicleDebtSection`, a ista sekcija je i u PDF-u.
  - „Ako vratite dug pre roka“ (`common/finance/early-repayment.ts`): ušteda po mesecima posle naknade, poređenje sa ulaganjem istog novca i najviša kamata uz koju se refinansiranje isplati. Kod zakupa je `null`.
    - Fizička lica i preduzetnici: gornje granice iz člana 48 Zakona o zaštiti korisnika finansijskih usluga (1%, odnosno 0,5% u poslednjoj godini, samo na deo preko 1.200.000 RSD, bez naknade kod promenljive kamate), uz povraćaj srazmernog dela obrade. Firme: 3% duga, najviše preostala kamata, po tarifniku jedne lizing kuće. Pravila su samo u tom fajlu, kao i kurs `RSD_PER_EUR`.
    - Čuva se u `simulation_results.earlyRepayment` (`select: false`), jer zavisi od uslova ponude iz tog trenutka. Učitava se zajedno sa stanjem po mesecima (`loadMonthlyDetails`). Prikaz je `EarlyRepaymentSection`, a u PDF-u su samo iznosi, bez grafikona.
- Keš, kredit i lizing uporedo: `common/finance/financing-comparison.ts` (obračun) i `simulations/features/compareWays` (izbor ponuda, `POST /simulations/compare`).
  - Za svaku vrstu se uzima ponuda sa najnižom kamatom i obradom koja prihvata isto učešće i rok, a za izabranu vrstu baš izabrana ponuda. Vrsta koja ne može dobija razlog u `unavailable`.
  - Svaka ponuda prolazi kroz postojeće obračune simulacije, pa je razlika do keša ista kao u njenoj sopstvenoj simulaciji. Nov obračun za poređenje se ne piše.
  - Uz sačuvanu simulaciju čuva se u `simulation_results.comparison`, sa ponudama iz tog trenutka. Kada je `null`, odeljak se ne prikazuje.
  - `comparison.rentalLimit` (`common/finance/rental-limit.ts`): do koje zakupnine je zakup bolji od svakog načina kupovine, preko `evaluatePlan` sa zadatom zakupninom (`fixedPayment`). Ponuda ispod granice mora da bude prva u poređenju, što proveravaju testovi. Granica važi uz isto učešće, a posebno je data i za zakup bez učešća. Prikaz je `RentalLimitSection`.
  - `comparison.cashPrice` (`common/finance/cash-price.ts`): koliko keš košta ili štedi prema kreditu ili finansijskom lizingu iz istog poređenja (ne prema zakupu, jer vozilo mora da ostane kupcu), uz očekivani prinos, upola manji i bez prinosa. Prikaz je `CashPriceSection`.
- Samo za firme (`common/finance/business-case.ts`, `BuildSimulationInsightsHandler`, kolona `simulation_results.businessCase`, kod fizičkih lica `null`):
  - `ownBusiness`: novac ostaje u sopstvenom poslu umesto u portfoliju. Zarada posla se oporezuje svake godine, pa je ovde, za razliku od `netBenefit`, uračunat i `taxShield.savingsVsCash`. Prag i ishodi za 5, 10, 15 i 20% se daju i bez unosa.
  - `vehicleEarnings`: zarada uz koju vozilo pokriva ratu, servise i osiguranje, i zarada uz koju na kraju nema gubitka. Pre poreza, bez vremenske vrednosti novca.
  - Unos firme je `businessReturnPct` i `vehicleMonthlyIncome` u zahtevu za simulaciju (nije obavezno). Granice su i u DTO-u i u `SimulationModal`. Prikaz su `OwnBusinessSection` i `VehicleEarningsSection`.
- Preporuke uz simulaciju: `common/finance/recommendations.ts` i `simulations/features/recommendations` (`POST /simulations/recommendations`): potreban prinos, drugo učešće i rok, i šta pomaže kada je verovatnoća uspeha self-fundinga ispod `TARGET_SUCCESS_PCT` (80).
  - `financing-plan.ts` je račun jednog plana bez baze, za mnogo ponavljanja. Mora da daje isti ishod kao `CalculateFinancedHandler` i `CalculateSelfFundingHandler` (proveravaju testovi), pa se izmena obračuna radi na oba mesta.
  - Rokovi se porede istog dana (`comparedAtMonth`, kraj najdužeg roka). Kod zakupa je `null`, jer posle kraćeg roka vozila više nema.
  - Svaka varijanta nosi i ishod uz upola manji prinos. Preporuka se nikad ne daje samo po očekivanom prinosu, jer tada uvek pobeđuju najduži rok i najmanje učešće.
  - Kod kredita i finansijskog lizinga učešće ne utiče na sigurnost self-fundinga, pa se ne predlaže kao rešenje.
  - Čuva se u `simulation_results.recommendations`. Kada je `null`, odeljak se ne prikazuje.
- Uvidi simulacije (2A), u `server/src/common/finance/`:
  - `tco.ts`: troškovi držanja i kriva vrednosti. Isti kod koriste TCO endpoint, procena vrednosti i simulacija.
  - `tax-shield.ts`: poreska ušteda firme uz finansiranje i pri kupovini za keš, jer pad vrednosti vozila umanjuje porez u oba slučaja. Korist finansiranja je samo razlika (`savingsVsCash`), nikad cela ušteda.
    - Otplata glavnice nije rashod. Kod kredita i finansijskog lizinga to su kamata i obrada, a kod operativnog cela zakupnina. `expense_recognition_pct` se odnosi samo na taj deo.
    - `afterTaxRatePct` je ugovorna kamata posle poreza. Razlika nije uračunata u `netBenefit` ni u `tco`.
    - PDV se u ponudama ne odbija (putnički automobili). Pravila nije potvrdio poreski savetnik.
  - `suitability.ts`: prihod i dug sa profila korisnika, DTI i rizik portfolija u odnosu na profil. Zona zaduženosti je `ok`, `caution` (preko 40% prihoda, ili 5 p.p. ispod granice ponude kada je granica niža) ili `over` (preko granice ponude). 40% je naš savet, a ne pravilo banke.
    - Mesečne obaveze su rate i 5% limita kartica i minusa (`credit_limits`). Računa ih samo `resolveIncomeAndExternalDebt`.
    - Firme nemaju DTI granicu ponude, već pokrivenost rata (DSCR): `over` ispod 1,25 (`MIN_DSCR`), `caution` ispod 1,5. Zarada je EBITDA bez poreza, koji se procenjuje iz neto dobiti (`net_profit`, nije obavezna). Granice daje samo `getDebtLimits`, a u rezultatu su `dscr` i `minDscr` (kod fizičkih lica `null`). Interno se i za firme poredi udeo zarade u %, pa `debt-fixes.ts` radi isto.
    - `savings` sa profila (`null` = nije uneto) daje upozorenje kada je manja od cene vozila i početnu vrednost u „Koji auto mogu“.
  - `installment-burden.ts`: deo plate koji ide na ratu po godinama, uz rast plate od 0%, 3% (cilj inflacije NBS) i 6%. Varijanta bez rasta se uvek prikazuje, a uz promenljivu kamatu i rata posle skoka od 2 p.p. Samo za fizička lica. Čuva se u `suitability.burden`, a prikaz je `BurdenSection`.
  - `readiness.ts`: „Koliko ste spremni za zahtev“, ocena A–D za jednu ponudu i izabrane uslove. Stavke su opterećenje ratama, sigurnost prihoda (staž i ugovor, ili starost firme i gubitak), rezerva posle učešća i obrade, i učešće (ne kod zakupa).
    - Ukupna ocena je prosek stavki, najviše jedan stepen bolji od najslabije (`combineGrades`). Rata preko granice ponude sama daje D. Podatak koji nije unet se ne ocenjuje, a `isPartial` to javlja.
    - Savet nosi ocenu stavke i ukupnu ocenu posle primene, izračunatu istim obračunom. Savet koji kvari ukupnu ocenu ili traži učešće veće od ušteđevine se ne daje.
    - Ocena nikad ne menja kamatu. `lowerRate` (0,5 p.p. manje) je samo pretpostavka za pregovore.
    - Koriste je ponude (`suitability.readiness`) i simulacija (čuva se u `simulation_results.suitability`, starije je nemaju). Prikaz je `ReadinessReport` u `features/eligible-products`, a ista sekcija je i u PDF-u.
  - `debt-fixes.ts`: šta spušta zaduženost kada zona nije `ok`: najmanje veće učešće, najkraći duži rok, oba zajedno kada nijedno nije dovoljno, iznos dugova za zatvaranje i cena vozila. Cilj daje `getDebtTargetPct`. Isti obračun koriste ponude (`suitability.debtFixes`) i simulacija (`suitability.credit.fixes`, starije simulacije ga nemaju), a prikaz je `DebtNotice` / `DebtFixList` u `features/eligible-products`.

  `BuildSimulationInsightsHandler` dodaje u financed/self-funding rezultat nova polja `tco`, `taxShield` (samo pravna lica) i `suitability`, koja se čuvaju u `simulation_results` kao jsonb. Postojeća polja se ne menjaju.

- Javni kalkulator vozila (`/kalkulator`, `POST /market/vehicle-cost`): `vehicle-cost.ts` računa stvarni trošak i poredi keš, kredit, finansijski i operativni lizing. Ruta je `@Public()` (90/min), ne čita i ne čuva podatke.
  - Neuneti troškovi se zamenjuju procenama i vraćaju u `assumptions`. Cene goriva su konstante u tom fajlu i treba ih povremeno osvežiti.
  - Operativni lizing je ovde zakup (vozilo se vraća). Isto važi i u simulacijama, ponudama i DTI-ju.
  - Put do simulacije: kalkulator prikazuje do tri slična vozila (`GET /market/similar-vehicles`, `@Public()`, samo polja kartice), a učešće i rok putuju kroz adresu (`features/eligible-products/financing-terms.ts`) preko ponuda i portfolija do `SimulationModal`. `callbackUrl` čuva i parametre adrese, i kroz prijavu i kroz registraciju (`lib/return-path.ts`).
  - Granice unosa su i u `client/features/vehicle-calculator/fields.ts` i u DTO-u, pa se menjaju zajedno.

- Alat „Koji auto mogu“ (`/koji-auto`, `POST /market/affordable-vehicles`): ušteđevina, mesečni iznos i rok daju ceo katalog podeljen na `self_funded`, `with_contribution`, `cash_only` i `out_of_reach`. Ruta je `@Public()` (90/min), ništa ne čuva, a POST je da iznosi ne bi ostali u adresi i logovima.
  - Obračun je `common/finance/affordability.ts`. Self-funding se srazmerno menja sa iznosom, pa se ušteđevina za 1 € rate računa jednom po roku (`savingsPerInstallmentEuro`, preko `self-funding-path.ts`, rezerva 2 rate) i važi za sva vozila.
  - U mesečni iznos ulaze doplata za ratu, servisi i osiguranje, a gorivo ne (`fuelMonthly` je samo procena uz 1.000 km mesečno). Od čega se iznos sastoji prikazuje samo `MonthlyCost`, na vrhu i na karticama. Bira se plan sa najmanjom doplatom. Zakup ulazi samo uz `includeRental`.
  - Uslovi za ponudu (`isEligible` u handleru) ponavljaju pravila iz `FindEligibleProductsForAssetHandler` u memoriji, pa se menjaju na oba mesta.
  - Primanja (`monthlyIncome`, `monthlyDebt`, `isBusiness`) nisu obavezna. Kada su uneta, odbacuju se planovi čija cela rata prelazi granicu iz `assessCreditCapacity`, a `isLimitedByIncome` kaže da je to jedini razlog. Prijavljenom korisniku se uzimaju sa profila (`monthlyIncome` i `monthlyObligations` iz `GET /users/me`).
  - Prinos je stalan. Verovatnoću uspeha daje tek simulacija, na koju kartica vodi sa popunjenim učešćem i rokom.
  - Granice unosa su i u `BudgetForm.tsx` i u DTO-u.

- Javne stranice (`/`, `/login`, `/register`, strane za lozinku i email, `/kalkulator`, `/koji-auto`): zajednički okvir je `client/components/public/PublicShell.tsx`, isti za prijavljene i neprijavljene. Gornja traka je `Navbar`, jedna za ceo sajt, a linkovi su joj u `getMainLinks` (`components/shared/navigation.ts`).
  - Bočni meni je samo na `/dashboard/*` i `/admin/*` (`hasSidebar`). Katalog, vozilo, ponude i simulacije su bez njega, u punoj širini.
  - Boje i tamna tema su samo u `components/public/public.module.css` (danju žuta podloga i plav auto, noću obrnuto). Ostale stranice koriste tokene iz `globals.css`, u istom stilu.
  - Početna stavlja simulacije u prvi plan. Nova vrsta simulacije dodaje se u `features/landing/modes.ts`.
  - Brojevi dolaze iz `POST /market/vehicle-cost`. Uz `investmentReturnPct` odgovor sadrži i `selfFunding`, koji koristi `runSelfFundingPath` (stalan prinos, rezerva od 2 rate, uračunati porez, provizija i trošak obrade).
  - Posle prijave korisnik se vraća na `callbackUrl` iz `proxy.ts`, i to samo ako je putanja na ovom sajtu.

- **Samo vozila:** nekretnine su sakrivene u prikazu, a kod, tabele i podaci ostaju.
  - Frontend uvek traži vozila (`type`, `category`, `targetType`, `assetType=vehicle`), a stambeni krediti se izbacuju iz liste proizvoda. Nov ekran ne sme da ponudi nekretnine.
  - „Nekretnine“ kao klasa ulaganja (portfoliji, investicioni profil) nisu imovina koja se kupuje i ostaju.

- Izgled platforme iza prijave (`client/app/globals.css`):
  - Boja brenda je `primary`/`brand`: plava danju, žuta noću. Zelena (`success`) je samo za dobar ishod (dobit, odobreno, aktivno), nikad za dugmad i linkove.
  - Tekst na `primary` je uvek `text-primary-foreground`, jer je `text-white` nečitljiv na žutoj.
  - Nema zaobljenja, senki, gradijenata ni natpisa velikim slovima. Font je Onest (`app/layout.tsx`).
  - Klasa `.band` (puna plava površina) je samo za glavni zaključak simulacije (`VerdictCard`), za scenu na pregledu (`SimulationStage`, kod administratora `PlatformStage`) i za mesečni račun na profilu (`FinanceSection`). Ostale celine naloga su na mekoj podlozi, `components/ui/Panel.tsx`.
  - Nacrtano vozilo je `VehicleScene`: podloga označava gorivo, a oblik je karoserija iz baze (`vehicles.body_type`). Nova karoserija se dodaje u `BodyType` na serveru (uz migraciju), pa u `Car.tsx` i `BODY_TYPE_LABELS`. Ponude ređa `rankOffers`, od najniže rate koju računa server.
  - Katalog: stanje i upit filtera su u `catalog-filters.ts`, a vozila se čitaju preko `hooks/useVehicles.ts` (TanStack Query, ključevi `queryKeys.assets`). Unos i izmena vozila invalidiraju `queryKeys.assets.all`.
  - Prozori koriste `components/ui/Modal.tsx` (`<dialog>`, prikazuje se samo dok je otvoren). Rata jedne ponude za vozilo stiže sa servera preko `useOfferEstimate`, a kamata se prikazuje preko `getContractRatePct` (nominalna + indeks), nikad samo `nominal_interest_rate`.
  - Strana proizvoda je za čitanje, a uslove menja admin u `ProductEditForm`, a partner na `/partner` (`OfferForm`). Portfolio kartica prikazuje raspon prinosa (`ReturnRange`: očekivani prinos ± rizik).
  - Izveštaj simulacije je `SimulationReport` (`simulation-result/components/report`), isti za svež i za sačuvan rezultat. Trake, merači i raspon ishoda su u `report.module.css`, a svi iznosi „u odnosu na keš“ uključuju trošak obrade.
    - Iznosi kroz vreme se crtaju samo komponentom `TimeChart` (sopstveni SVG; mesec se bira mišem, dodirom ili strelicama), a u PDF-u preko `PdfLayoutService.drawLineChart`. Keš je uvek siv, a izabrano finansiranje u boji brenda.
    - `WaysSection` („Keš, kredit i lizing uporedo“) i `EndStateSection` dele traku `HoldingsBar` (vozilo + novac).
    - `RecommendationsSection` („Šta bi bilo da promenite uslove“) vodi na novu simulaciju sa izabranim uslovima.
    - `EndStateSection` („Koliko imate na kraju“) i `InstallmentsSection` („Ko plaća rate“, samo self-funding) se prikazuju kada postoji stanje po mesecima. Iznos „iz plate“ računa samo `getOwnPayment`.
  - Investicioni profil je upitnik od pet pitanja (`investments-profile/risk-quiz.ts`). Klijent šalje samo redne brojeve odgovora, a nivo rizika i iskustva određuje server (`common/finance/risk-quiz.ts`), pa se redosled odgovora ne menja. Rizik ograničavaju rok i odgovor da li korisnik može sam da plaća ratu (`lossCapacity`).
    - Odgovori `horizon` i `loss_capacity` se čuvaju, pa `assessSuitability` upozorava kada plan traje duže od roka iz upitnika i, samo kod self-fundinga, kada korisnik ne može sam da plaća ratu.
    - Upitnik važi godinu dana. `renewalReason` (`expired` / `new_question`) i `horizonMonths` daje server (`modules/profiles/risk-profile-view.ts`), a tekst je u `renewal-text.ts`. Podsetnik je `RiskProfileNote` i ne menja ocenu podobnosti.
    `portfolio-preview` vraća `riskScore`, a klijent ga poredi sa nivoom samo preko `fitsRiskProfile`. Upitnik se nudi na strani portfolija i pre prvog self-fundinga. Kolona `preferred_asset_classes` se više ne koristi.
  - Početna naloga je pregled `/dashboard` (`features/dashboard`): scena sa izabranom simulacijom (`SimulationStage`, podrazumevano poslednja) i do šest vozila za izbor. Izabrano vozilo menja i mesečni račun ispod (`BudgetPanel`, `getBudget`), koji je samo prikaz: rate i prihod dolaze sa servera, a 40% je isti savet kao `CAUTION_DTI_PCT`. Podaci su na podlozi `muted`, bez okvira. Lični i finansijski podaci su na `/dashboard/profile`, gde se koliko ostaje posle obaveza računa istim `getBudget`. Izmena je forma na mestu (`IndividualForm` / `BusinessForm`), a čuvanje osvežava i ponude.
  - Strana dokumenata ima jedan red po vrsti (`user-documents/document-rows.ts`), stanje daje poslednji poslat dokument, a slanje je u samom redu. Vrsta ima `audience` (svi, fizička lica, firme), koju bira administrator: `GET /documents/types` i slanje je proveravaju preko `audiencesForRole`.
  - Razlika u odnosu na keš računa se samo preko `getCashAdvantage` (`report/report-data.ts`), u listi, na pregledu i u zaključku.

- Administratorski pregled (`/admin`, `AdminView`): scena sa poslednjih 30 dana (`PlatformStage`, isti brojevi kao `/admin/statistika`), posao koji čeka (`WaitingPanel`) i promenljive kamate (`RatesPanel`). Oblik vozila stiže kao `bodyType` iz `AnalyticsQueries.topVehicles`.
- Administratorske strane koriste okvir iz `features/admin/components/admin-ui.tsx` (`AdminPage`, `Segmented`, `TextButton`). Jednostavan spisak (naziv i nekoliko polja) je `ResourceView` + `useAdminResource`: lista, unos u prozoru, brisanje uz potvrdu i osvežavanje keša. Nov spisak se ne piše ručno.
  - Spisak su `Rows` i `Row` (meka podloga, bez okvira), a filteri idu u `FilterPanel`. Broj ili crtež u redu ide u `aside` (`renderAside` u `ResourceView`).
  - Unos vozila i proizvoda ima pregled uživo (`VehiclePreview`, `ProductSummary`); `ProductSummary` je isti sadržaj kao na kartici u spisku.
  - Administratorski meni je podeljen u grupe (`ADMIN_GROUPS` u `navigation.ts`), pa nova strana ide u odgovarajuću grupu.

- „Ako dođe kriza“ (`common/finance/crisis-test.ts`, uz svaku simulaciju, i bez self-fundinga): krize 2008. i 2020. od prvog meseca plana, i pad ulaganja 15% uz kamatu +2 p.p. (samo promenljiva).
  - Stvarna mesečna kretanja po klasama, u evrima, su konstante u `crisis-history.ts`, pa nema poziva spoljnom servisu. Kripto 2008. nije postojao, pa se uzima pad iz 2018. Nepoznata klasa se računa kao akcije.
  - Bez krize mora da da isti ishod kao `evaluatePlan` (proveravaju testovi). Kriza pogađa i ulaganja kupca za keš.
  - Likvidnost: koliko meseci novac na dnu krize plaća ratu i ostale obaveze bez prihoda. Uz unetu ušteđevinu polazi se od nje, a bez nje od cene vozila (`usesSavings`). Ishod prema kešu uvek polazi od cene vozila. Bar 6 meseci je `ok`, bar 3 `caution`. Doplate iz džepa se ne računaju kao novac korisnika.
  - Čuva se u `simulation_results.crisisTest` (`select: false`), a učitava ga `loadMonthlyDetails`. Prikaz je `CrisisSection`, a ista sekcija je i u PDF-u. U objašnjenje idu samo pad i ishod, bez broja meseci, jer bi otkrio ušteđevinu.

- „Moje finansiranje“ i obaveštenja (`modules/financings`, `modules/notifications`, `client/features/financing`, strana `/dashboard/finansiranje`):
  - Korisnik unosi kredit ili finansijski lizing koji već otplaćuje (`financings`): dug, broj rata i ukupnu kamatu na dan unosa. Stanje danas, naknadu za vraćanje, granicu kamate i najbolju ponudu računa samo `common/finance/refinancing.ts`, preko istih pravila kao `early-repayment.ts`. Izmena je novo stanje na današnji dan.
  - Porede se samo aktivni krediti u evrima bez učešća (`RefinancingOffersService`). Ko ima fiksnu kamatu ne dobija promenljivu. Isplati se od 200 € uštede (`MIN_REFINANCING_SAVING_EUR`), posle naknade i obrade.
  - `MonitoringScheduler` minut posle starta i na svakih 6 sati prvo osvežava EURIBOR, pa pokreće `MonitorFinancingsHandler`. Isključuje se preko `MONITORING_ENABLED=false`.
  - Promena kamate od 0,1 p.p. je samo obaveštenje na sajtu. Refinansiranje se javlja najviše jednom u 90 dana, a emailom samo uz `email_alerts` i potvrđenu adresu. Svako obaveštenje se prvo zauzme jednim `UPDATE` upitom, da ne nastane dvaput. Ono što važi već pri unosu vidi se na strani i ne šalje se.
  - EURIBOR (`index-rates/features/syncEuribor`): mesečni prosek sa ECB-a, besplatno i bez ključa. `source_period` je mesec proseka, a `null` kod ručnog unosa. Ručni unos ostaje dok ne stigne prosek za taj mesec.
  - Novo obaveštenje je red u `notifications`. `GET /notifications` i `POST /notifications/read` rade samo nad sopstvenim. Čitanje traži `scope` (`financing` ili `inquiries`), jer se svaka vrsta čita na svojoj strani (`notification-pages.ts`), pa nov tip ide i u `SCOPE_TYPES`. Broj nepročitanih je u gornjoj traci (`Navbar`).

- Partneri (`modules/partners`, `client/features/partner`, strane `/partner/*`): zaposleni u banci ili lizing kući sam uređuje ponude svoje kuće.
  - Uloga `partner` je vezana za jednu kuću (`users.provider_id`). Kuća se uvek čita iz baze po prijavljenom korisniku, nikad iz zahteva ni iz JWT-a. Sve rute su pod `/partner` uz `@Roles('partner')`, a ponudu učitava samo `ManageOffersHandler.findOne` (tuđa je 403).
  - Nalog otvara administrator (`/admin/partneri`, `ManagePartnersHandler`), bez lozinke. Pozivnica je `AccountTokenPurpose.PARTNER_INVITE` (tri dana) i vodi na `/nova-lozinka`. Nova lozinka poništava sve linkove iz `PASSWORD_PURPOSES`.
  - Partner menja kamatu, EKS, obradu, učešće, rok, granicu zaduženosti i pravilo za vozila. Poreska pravila, marža i rezidualna vrednost su kod administratora, a stambene kredite ne vidi. Nova ponuda nije vidljiva dok je ne objavi. EKS ne može biti ispod ugovorne kamate.
  - Izmene idu kroz iste handlere kao administratorske (`Create/UpdateFullProductHandler`, `ToggleActiveStatusHandler`), koji u istoj transakciji upisuju `product_changes` (`financial-products/product-changes.ts`). Novo polje ponude mora da se doda u `readFields` i u `ChangeHistory.tsx`. Partner ne vidi email administratora.
  - Provere uloge na klijentu su u `lib/roles.ts` (`isClientRole`, `getHomePath`). Uslov „nije admin“ više ne znači da je korisnik kupac.

- Strana partnera (`modules/partner-pages`, `client/features/partner-page`, javno `/p/<naziv>`, uređivanje na `/partner/strana`):
  - Jedna strana po kući ili salonu (`partner_pages`): `provider_id` ili `salon_name`, nikad oba. Kuća prikazuje samo svoje ponude, a salon kuće koje sam izabere (`offered_provider_ids`). `slug` se posle nastanka ne menja, jer stoji na odštampanim QR kodovima.
  - Uloga `salon` je za zaposlenog u auto-salonu (`users.salon_page_id`). Ima samo svoju stranu i nalog, bez ponuda i upita. Nalog otvara administrator na `/admin/partneri`, a isti naziv salona znači istu stranu.
  - Čija je strana određuje samo `PartnerPagesService.findOwn`, iz baze. Javno se vraća samo `toPageView`, i to za objavljenu stranu. Za objavljivanje je potreban telefon ili email, a za salon i bar jedna kuća.
  - Rate računa `common/finance/page-offers.ts` preko `calculateProductInstallment`. Vozilo nije iz kataloga, pa se vrednost na kraju zakupa procenjuje kao u javnom kalkulatoru. Uz ponudu koja ne važi uvek stoji razlog. Uz kamatu se uvek prikazuje i EKS.
  - Ništa o kupcu se ne čuva: „Pitajte za ovu ponudu“ otvara njegov program za email.
  - Logo je PNG ili JPG do 1 MB, bez SVG-a (može da sadrži skriptu), i jedini je fajl iz `DocumentStorageService` koji se javno prikazuje.
  - Boju slova na boji partnera bira `getInkOn` (`brand-colors.ts`). Strana nema gornju traku platforme (`isPartnerPage`). Pregled kod partnera koristi isti `PageHero`.
  - Granice unosa su i u `page-terms.ts` i u `PageOffersDto`. QR kod pravi `qrcode` u pregledaču.

- Statistika (`modules/analytics`, `client/features/analytics`, strane `/partner/statistika` i `/admin/statistika`): samo zbirni brojevi, bez ijednog podatka o kupcu.
  - Posete su dnevni zbirovi u `daily_counts` (strana partnera ili ponuda, događaj, dan, broj). Korisnik, IP adresa, uređaj i tačno vreme se ne upisuju, pa isti kupac može biti izbrojan više puta. Upisuje ih samo `RecordEventHandler`, jednim `INSERT ... ON CONFLICT`.
  - Klijent broji preko `record-event.ts`, jednom po učitavanju strane. To se pamti samo u memoriji, nikad u cookie-ju ni u `localStorage`. Prijavljen partner i administrator se ne broje.
  - Simulacije, upiti i novi kupci se broje iz postojećih tabela, pa postoje i za ranije periode. Svi SQL upiti su u `AnalyticsQueries` i vraćaju samo zbirove. Dan je uvek po beogradskom vremenu.
  - „Šta kupci traže“ (medijane) se prikazuje tek od pet različitih kupaca (`MIN_CUSTOMERS`). Nov podatak o ponašanju kupaca ide uz isti prag.
  - Periodi su 30, 91 i 364 dana (`period.ts`). Prethodni period je `null` kada posete tada još nisu brojane. Kuća i salon se čitaju iz baze (`findOwn`); salon ima samo svoju stranu (`house` je `null`).

- Upiti (`modules/inquiries`, `client/features/inquiries`, strana `/dashboard/upiti`): kupac šalje svoje podatke jednoj kući, sa strane ponude ili iz sačuvane simulacije, uz saglasnost za baš taj upit.
  - Šta kuća dobija određuje samo `inquiry-content.ts`. Kupac isti sadržaj vidi pre slanja (`GET /inquiries/preview`), a otisak (`fingerprint`) sprečava da ode nešto što nije video. Nov podatak se dodaje tamo, nikad samo u prikaz partneru. Ušteđevina se ne šalje.
  - Primanja i obaveze idu samo uz posebno polje, i prikazuju se tek kada ga kupac izabere, jer saglasnost glasi na „prikazane podatke“.
  - U `inquiries` je snimak (`shared_data`) i tekst saglasnosti. Povlačenje odmah briše snimak, a ostaje zapis bez ličnih podataka. Rata se računa iz današnjih uslova ponude, i kada upit kreće iz stare simulacije.
  - Upit prima samo kuća sa uključenim partnerom koji ima lozinku (`findReceivingProviderIds`), inače se dugme ne prikazuje. Jedan otvoren upit po ponudi i vozilu (`UQ_inquiries_open`), najviše 10 po korisniku.
  - Tekst saglasnosti (`buildConsentText`) nije pregledao pravnik.
  - Kod kuće (`features/partnerInquiries`, `/partner/inquiries`, strana `/partner/upiti`): spisak po stanjima, promena stanja i izvoz u CSV. Stanja su `InquiryStatus`, a povučen upit je odvojeno (`withdrawn_at`). Posle `won` i `rejected` kupac može ponovo da pošalje isti upit.
  - Obaveštenja šalje samo `InquiryNotifier`: kući za nov i povučen upit (na sajtu i emailom), kupcu za promenu stanja (samo na sajtu). U poruci za kuću nema podataka o kupcu, samo broj upita (`getInquiryNumber`) i vozilo.
  - Novo polje iz `inquiry-content.ts` dodaje se i u `DATA_COLUMNS` (`inquiries-csv.ts`). Vrednost koja počinje kao formula dobija apostrof, jer deo teksta upisuje kupac.

- „Moj finansijski plan“ (`modules/financial-plan`, `client/features/financial-plan`, strana `/dashboard/plan`): isti plan na strani (`GET /financial-plan`) i u PDF-u (`GET /financial-plan/pdf`), uz `simulationId` ili bez vozila.
  - Obračun i svi koraci su u `common/finance/financial-plan.ts`. Prihod, dugovi i novac su uvek sa sadašnjeg profila, a uslovi vozila iz sačuvane simulacije. Zaduženost se zato računa ponovo, ne čita se iz `suitability`. Ništa se ne čuva i AI se ne poziva.
  - Nov savet se dodaje kao korak (`buildStepsNow` / `buildVehicleSteps`) i pojavljuje se na oba mesta. Ne sme da predloži nešto što korisnik ne može da plati: `findBetterWay` preskače keš bez cele cene i ratu preko granice.
  - „Posle poslednje rate“: iznos rate se dalje ulaže 5, 10 i 15 godina, uvek uz upola manji prinos i bez zarade, i u današnjim cenama (`INFLATION_PCT`). Kod self-fundinga koji sam plaća rate raste samo ono što ostane u portfoliju.
  - Firme dobijaju i odeljak „Porez i posao“ (`taxShield`, `businessCase` iz simulacije). Rezerva računa samo rate, bez troškova života. Koraci u PDF-u se crtaju preko `PdfLayoutService.drawSteps`.

- Analiza rizika (2B):
  - `self-funding-path.ts` je jedina putanja self-fundinga: koriste je simulacija, Monte Carlo, stres testovi i javni kalkulator.
  - `monte-carlo.ts` računa prinose po korelacijama i volatilnostima instrumenata (Cholesky). Ima seed (podrazumevano 42) i fallback režime `partial_correlation` / `independent` / `deterministic`.
  - `stress-test.ts` sadrži scenarije pada tržišta, skoka stope i pada prihoda.

  `RunRiskAnalysisHandler` se poziva samo kada je u telu self-funding zahteva `includeRiskAnalysis: true` (opciono `monteCarloIterations`, `monteCarloSeed`). Bez tog polja odgovor se ne menja. Rezultat se čuva u `simulation_results.riskAnalysis` (jsonb), a prikazuju ga PDF i AI kontekst. Brojevi sekcija u PDF-u se dodeljuju redom (`drawTitle`).

  `UserFinancialContextService` (`common/user-context`) učitava prihod, dug i profil. Kada podaci fale, sve radi kao ranije: `suitability.status = 'unknown'`, a lista proizvoda nema `suitability`. Podobnost je savetodavna i ne blokira simulaciju.
- PDF: svi izveštaji idu preko `PdfLayoutService` (`server/src/common/pdf/`, `PdfModule`): DejaVu Sans TTF iz `server/assets/fonts/dejavu` (licenca je tamo), zajedničko zaglavlje/redovi/Markdown/podnožje. Red tabele se ne prelama preko dve strane (`ensureSpace`). Ne koristiti Helveticu ni „ćelavu“ latinicu. Jest transpiluje ESM zavisnosti pdfkit-a (`transformIgnorePatterns` u `server/package.json`).
- AI (objašnjenje simulacije, `modules/ai/features/explanation`): zaključak i sve brojeve određuje server, a LLM (Groq) ih samo prepričava. Modeli su na probi pogrešno protumačili ko je u prednosti, pa se sirov JSON simulacije nikad ne šalje.
  - `simulation-facts.ts` pravi zaključak i gotove rečenice u tri odeljka. To je i prompt i tekst koji se prikazuje kada AI nije dostupan. Nov uvid koji treba da uđe u objašnjenje dodaje se ovde, kao rečenica.
  - Tekst odlazi spoljnom servisu, pa u činjenice ne idu ime, email, ID, plata ni ušteđevina (samo procenti).
  - `findProblem` (`explanation-text.ts`) odbija tekst sa brojem kog nema u činjenicama, bez broja iz „Na šta da pazite“, sa pogrešnom valutom ili pismom, ijekavicom ili zaključkom suprotnim od našeg. Izuzetak su uslovne rečenice.
  - Modeli: `GROQ_MODEL`, pa `GROQ_FALLBACK_MODEL`, pa gotov tekst. Zato je `GROQ_MAX_RETRIES` 0. Besplatni limit je po modelu: 100 zahteva dnevno i 8.000 tokena u minuti (`MAX_TOKENS` se računa unapred). `qwen` je izbačen, jer je prepričavanjem menjao smisao.
  - `GET /simulations/:id/explanation` nikad ne zove LLM. `POST` na istu adresu (5/min po korisniku) i `export-ai-pdf` (10/min) ga zovu samo ako tekst nije sačuvan u `simulation_results.aiAnalysis`. Čuva se samo tekst LLM-a, a gotov tekst se pravi svaki put.
  - Mesečni broj po korisniku je `AI_EXPLANATIONS_PER_MONTH` (podrazumevano 5, 0 isključuje AI), a broji se u `ai_usage` samo preko `AiQuotaService`. Mesto se zauzima pre poziva LLM-a i vraća ako tekst nije napisan ili sačuvan. Posle toga korisnik dobija gotov tekst, i na strani i u PDF-u. Odgovor nosi `quota`. Sačuvan tekst se ne broji ponovo. Nova radnja koja zove LLM za korisnika koristi isti servis.
  - Prikaz je `ExplanationSection` („Šta ovo znači za vas“) u `features/simulation-details`, samo za sačuvanu simulaciju. AI se poziva dugmetom, ne pri otvaranju strane.
- Logovanje: ne loguje se ceo objekat greške. Koristi se `describeError` (`common/logging`), koji daje ime, kod i poruku, bez `parameters` i `detail` (tamo su heš lozinke i email). Na frontendu nema debug `console.log`, i ne loguje se `AxiosError` sa telom zahteva.
- Baza i migracije (3A):
  - **Šema se menja samo migracijama** (`server/src/database/migrations`). `synchronize` je isključen (`DB_SYNCHRONIZE=false`, zabranjen u produkciji).
  - **Pokretanje:** app pri startu sama pokreće migracije koje čekaju (`DB_MIGRATIONS_RUN=true`). CLI i seed idu preko `src/data-source.ts`, a zajednička konfiguracija je u `database/typeorm.options.ts` (glob za entitete i migracije).
  - **Postojeće migracije:** `InitialSchema` se preskače nad bazom koju je ranije napravio `synchronize`. Ostale migracije su idempotentne (`IF [NOT] EXISTS`).
  - **Nova izmena entiteta:**
    1. `npm run migration:generate -- src/database/migrations/<Naziv>`
    2. proveriti generisani SQL
    3. `npm run migration:run`
  - **Ne menjati `name`** postojećih migracija (to je ključ u tabeli `migrations`).
  - **Indeksi:** dodaju se kao `@Index('IDX_<tabela>_<kolona>', [...])` u entitetu, uz migraciju.
- API dokumentacija: `@nestjs/swagger`. UI je na `/api/docs`, JSON na `/api/docs-json`. Podrazumevano je uključen samo u development okruženju, inače uz `SWAGGER_ENABLED=true` (`src/config/swagger.ts`). DTO šeme pravi CLI plugin (`nest-cli.json`) iz class-validator dekoratora, pa ručni `@ApiProperty` nije potreban.
- Frontend: `client/features/<feature>/{components,hooks,page,types}`, rute u `client/app/(public)` i `client/app/(leasewise)`, HTTP klijent u `client/lib/api.ts`.
- Data fetching na frontendu (3B):
  - **TanStack Query:** `QueryProvider` je u `app/layout.tsx`, podešavanja u `lib/query-client.ts` (staleTime 30 s, retry samo za mrežne i 5xx greške), ključevi keša u `lib/query-keys.ts`.
  - **Nov kod** koristi `useQuery`/`useMutation`, a mutacije invalidiraju ključ (npr. `queryKeys.documents.all`). Ne piše se novi `useEffect + useState` fetch.
  - **Keš se briše** pri prijavi i odjavi (`AuthContext`), da drugi nalog na istom browseru ne vidi tuđe podatke.
  - **Poruke grešaka** idu kroz `getApiErrorMessage` (`lib/api-error.ts`). Ne loguje se ceo `AxiosError`, jer `config.data` nosi telo zahteva (lozinke).
  - **Prebačeno na Query:** profil, dokumenti (moji, tipovi, upload, na čekanju, verifikacija), simulacije (lista sa stvarnom paginacijom, detalji), portfoliji i dashboard. Ostali admin hook-ovi su još na `useEffect`.
- Next 16 specifičnosti: `client/proxy.ts` (bivši `middleware.ts`, funkcija `proxy`) radi samo UX preusmeravanja po `token`/`role` cookie-ju; autorizacija je na backendu. Default export layout-a mora biti obična komponenta (`LayoutProps`), a ne rezultat `dynamic()`.
- Zaštita ličnih podataka:
  - **JMBG se ne prikuplja** (migracija `RemoveJmbgAndAddIncomeProof`) i ne vraća se: nijedan obračun ga ne koristi. Nalog fizičkog lica je jedinstven samo po emailu.
  - **PIB** se proverava kontrolnom cifrom (`@IsPib`, `common/identifiers/pib.ts`), samo pri registraciji. Za matični broj firme se proverava samo da ima 8 cifara, jer pravilo kontrolne cifre nije potvrđeno.
  - **„Prihod potvrđen dokumentom“** (`common/finance/income-proof.ts`): vrsta dokumenta sa `proves_income` pri odobravanju pamti prihod sa profila (`verified_income`, `verified_at`). Potvrda važi samo za taj iznos (plata ili EBITDA) i godinu dana. Klijent šalje iznos koji je administrator video (`confirmed_income`), a server odbija ako se profil u međuvremenu promenio. Oznaka ne menja ni ocenu ni obračun.
- Upload dokumenata (3B):
  - **Upload:** `POST /documents/upload` je multipart (`file` + `doc_type_id`). Dozvoljeni su PDF, PNG i JPG do 5 MB. Tip se proverava po sadržaju (magic bytes), a ne samo po MIME-u (`modules/documents/storage/document-file.ts`).
  - **Čuvanje:** fajl ide na disk pod nasumičnim imenom (`DocumentStorageService`, `UPLOAD_DIR`, podrazumevano `storage/uploads`, u `.gitignore`). `file_url` je interni ključ, a ne URL.
  - **Čitanje:** samo kroz `GET /documents/:id/file`, uz `assertOwnerOrAdmin`. Na frontendu se fajl otvara preko `openDocumentFile` / `DocumentFileButton` (`features/documents`), nikad preko `<a href={file_url}>`.

## Komande
```bash
# server (potreban server/.env, šablon: server/.env.example)
cd server
npm run start:dev      # dev server :3000
npm run build
npm run lint           # napomena: radi --fix
npm test               # jest unit (*.spec.ts u src/)
npm run seed           # seed baze (prvo primeni migracije; koristi src/data-source.ts)
npm run migration:run  # primena migracija (app ih pokreće i sama pri startu)
npm run migration:generate -- src/database/migrations/<Naziv>

# client
cd client
npm run dev            # :3001
npm run build
npm run lint

# sve preko dockera
docker compose up --build
```

## Pravila za izmene
- **Bez `|| 'fallback'` za tajne i ključeve.** Svaka env vrednost se dodaje u `EnvironmentVariables` (`server/src/config/env.validation.ts`) i čita preko `ConfigService.getOrThrow`. Aplikacija mora da odbije start ako nešto fali.
- **Ne dirati biznis logiku van traženog koraka.** Bez usputnih refaktora, preimenovanja i „popravki“ koje nisu tražene.
- **Ne commit-ovati** `node_modules/`, `dist/`, `.next/`, `.env`, `*.tsbuildinfo`, lokalne emulatore (`__azurite_*`, `__queuestorage__`) ni artefakte sa pokvarenim putanjama (`client/D:\...`).
- Izmene moraju biti minimalne i tipski bezbedne (bez novih `any`). Finansijska logika (amortizacija, self-funding, DTI, podobnost, TCO) mora biti praćena unit testovima.
- Poruke korisnicima i izuzeci su na srpskom, kao u postojećem kodu.
- **Svaka nova korisnička ruta** koja prima ID resursa mora imati proveru vlasništva (`assertOwnerOrAdmin` / `AssertPortfolioAccessHandler`). **Svaka nova admin ruta** mora imati `@Roles('admin')` i stavku u `server/src/modules/auth/guards/admin-routes.spec.ts`.

## Status i redosled rada
Radi se fazno, jedan korak po jedan (detalji u `ANALIZA_PROJEKTA.md`):
- **Faza 0 (završena)**
  - 0A: higijena repozitorijuma (bez `node_modules`, build artefakata i emulatora u git-u), fail-fast env validacija, bez fallback tajni.
  - 0B: globalni `RolesGuard`, zaključane admin rute, uloge postavljene na serveru pri registraciji.
  - 0C: IDOR provere vlasništva, httpOnly cookie sesija, `POST /auth/logout`, rate limit na login, CORS iz env-a, blokiran nalog ne može da se prijavi.
- **Faza 1**
  - **Napomena:** modul `credit-score` i tabele `credit_snapshots` i `credit_score_categories`, koji se pominju u 1A i 2A, kasnije su uklonjeni (migracija `DropCreditScore`). Zaduženost se uvek računa iz trenutnih podataka sa profila. Za buduće zahteve ka lizing kućama pravi se nova tabela.
  - 1A (završen): anuitet pri 0% je linearna otplata. DTI kada prihod nije pozitivan daje eksplicitno odbijen snapshot. Validacija roka (ceo broj, ≤ `max_tenure`) i minimalnog učešća važi i u credit-score. Rata u DTI-ju je ista kao u amortizaciji (nominalna stopa, ne EKS). Podobnost proizvoda koristi `total_price` kao simulacija. `selectCategoryForDti` (skor = 100 − DTI, deterministički redosled, samo aktivne kategorije). Odbijen snapshot dobija najnižu kategoriju ili eksplicitnu grešku (nema više `|| 1`). Financed `netBenefit` uključuje oportunitetni trošak rata (stara vrednost je u `grossBenefit`). Self-funding ne zarobljava novac u poslednjem baferu. Sve ovo je pokriveno unit testovima.
  - 1B (završen): DejaVu Sans TTF u PDF-u (č, ć, š, ž, đ rade i nema više sanitizacije u ćelavu latinicu), zajednički `PdfLayoutService` za izvoz simulacije i AI PDF. AI analiza se kešira po simulaciji (kolone + migracija `1797970102141-AddAiAnalysisCacheToSimulationResults`), uz `?refresh=true`. Groq konfiguracija ide kroz env (`GROQ_MODEL`, `GROQ_TIMEOUT_MS`, `GROQ_MAX_RETRIES`), bez `models.list()` u konstruktoru. Prompt, keš i `?refresh=true` su kasnije zamenjeni (`features/explanation`).
- **Faza 2**
  - 2A (završen): credit-score/DTI i investicioni profil su povezani sa simulacijom (`suitability`) i sa `GET /financial-products/:assetId/eligible-products`. Lista dobija `suitability` po proizvodu i nove parametre `downPaymentPct`, `tenureMonths` i `onlyAffordable`. Rezultat simulacije sadrži TCO sa rezidualnom vrednošću i poređenjem keš / finansiranje / self-funding (`tco.scenarios`, `cheapestScenario`) i poreski štit iz `tax_rules` za pravna lica (obračun je kasnije ispravljen, videti `tax-shield.ts`). Migracija je `1798061542337-AddSimulationInsightsToSimulationResults`. PDF simulacije prikazuje nove sekcije ako postoje. Formula PDV uštede u `full-analysis` je ispravljena (odbija se samo PDV sadržan u rati).
  - 2B (završen): Monte Carlo self-fundinga. Daje verovatnoću uspeha, p10/p50/p90 za konačnu vrednost portfolija, manjak i neto korist, i prosečan i medijanski mesec iscrpljivanja. Stres testovi su pad tržišta 20/30%, stopa +2 p.p. (samo varijabilni proizvodi), prihod -30/-100% i kombinovani scenario, uz ocenu po scenariju (`ok`/`warning`/`critical`), manjak i rezime. Uključuje se preko `includeRiskAnalysis` na `POST /simulations/self-funding` i `/save`. Migracija je `1798148012519-AddRiskAnalysisToSimulationResults`.
- **Faza 3**
  - 3A (završen):
    - **Migracije:** `data-source.ts` koristi glob, migracije su povezane, a `synchronize` je isključen preko env-a. Dodata je bazna migracija `InitialSchema`. Konflikt dve migracije `AddUniqueToCategoryName` je rešen (druga je preimenovana u `AddUniqueToFeatureName` uz isti `name`), a obe su idempotentne.
    - **Indeksi:** 25 indeksa na FK i filter kolone (`AddPerformanceIndexes`).
    - **Ostalo:** Swagger iza env zastavice. Uklonjeni su `@google/genai`, `passport-local` i root `package.json`, a `faker` je premešten u devDependencies.
    - **Provereno:** migracije nad čistom bazom daju šemu jednaku entitetima (`migration:generate --check`).
  - 3B (završen):
    - **Build:** Next build prolazi. Layout je izvezen kao obična komponenta, `middleware.ts` je postao `proxy.ts` bez nepostojećih `/business` i `/individual` prefiksa (i bez petlje preusmeravanja kada fali `role` cookie), a ispravljeni su pokvareni importi tipova instrumenata.
    - **Mock podaci:** uklonjeni su iz dashboard-a, grafikona, dokumenata i profila. Dashboard računa metrike iz sačuvanih simulacija, zaduženosti sa profila (`debtRatioPct` iz `GET /users/me`), portfolija i dokumenata, sa praznim stanjima.
    - **Upload dokumenata:** pravi multipart upload, sa migracijom `1798223943915-AddFileMetadataToUserDocuments` (`original_name`, `mime_type`, `size_bytes`) i bezbednim preuzimanjem.
    - **TanStack Query:** uveden za ključne hook-ove.
    - **Duplikati:** objedinjeni su `Row` komponente (`features/asset-form`, sa `tone` light/dark), `MetricCard` (`components/ui`, varijanta `compact`) i tipovi, hook-ovi i kartice dokumenata (`features/documents`).
    - **Simulacije:** `GET /simulations` prima `page` i `limit` (najviše 50).
- **Faza 4**
  - Opcija A (završena), završno poliranje i spremnost za odbranu:
    - **AI rute:** zaštićene (rate limit po korisniku), a `<think>` blokovi se čiste. Admin ruta `ai-analysis` je kasnije uklonjena.
    - **Procena vrednosti:** `calculate-valuation` odbija cenu ≤ 0 (bez NaN/Infinity), a nedostajuća kategorija daje 400 umesto 500.
    - **Bezbedni logovi:** registracija više ne loguje parametre upita; uklonjeni su debug logovi na serveru i klijentu.
    - **Lint:** server 0 problema; klijent samo postojeći `exhaustive-deps` u hook-ovima koji nisu na TanStack Query-ju.
    - **Env:** u `.env.example` je dokumentovano da se `GEMINI_*` i `JWT_EXPIRES_IN` ne koriste (trajanja su u `modules/sessions/refresh-token.ts`).
    - **Dokumentacija:** glavni `README.md` sadrži runbook, demo naloge i ograničenja modela.
  - Opcija B (po potrebi, nije rađena): tržište (stvarni podaci o cenama i vrednostima), notifikacije, provajderi (integracije i ponude), monetizacija.
