# LeaseWise – analiza projekta

## 1. Šta je LeaseWise

Platforma za **simulaciju finansiranja imovine** (vozila i nekretnina) kroz lizing ili kredit, s jednom posebnom idejom: **self-funding**. Korisnik ne plaća imovinu gotovinom, već uzme lizing, a novac koji bi dao za kupovinu uloži u investicioni portfolio. Rate se zatim pokrivaju iz prinosa portfolija i iz bafera gotovine.

**Stack:**
| Sloj | Tehnologija |
|---|---|
| Backend | NestJS 11, TypeORM, PostgreSQL 15, JWT (passport-jwt), bcrypt, PDFKit, Groq SDK (LLM) |
| Frontend | Next.js 16 (App Router), React 19, Tailwind 4, axios, react-hook-form, recharts |
| Infra | docker-compose (db, pgAdmin, backend, frontend) |

**Arhitektura:** backend je organizovan kao *vertical slice*: svaka funkcionalnost ima svoj `controller + handler + dto` (`server/src/modules/<modul>/features/<feature>`). Frontend prati isti princip kroz `client/features/<feature>/{components,hooks,page,types}`.

## 2. Šta se dešava u sistemu (po modulima)

| Modul | Šta radi |
|---|---|
| **auth / users** | Registracija fizičkih i pravnih lica, prijava (JWT na 1 dan), uloge `admin / individual / business`, admin pregled i blokiranje korisnika |
| **documents** | Tipovi dokumenata (admin), korisnik šalje dokument, admin ga verifikuje ili odbija |
| **assets** | Katalog imovine (vozilo/nekretnina) sa filterima i paginacijom, karakteristike (features), osiguranja i održavanja vezana za imovinu |
| **market** | Kategorije tržišne amortizacije i procena trenutne vrednosti imovine |
| **maintenances** | Tipovi održavanja, mesečni trošak držanja, **TCO** (ukupni trošak vlasništva) za N godina |
| **providers / index-rates** | Banke i lizing kuće, referentne kamatne stope (npr. EURIBOR) za varijabilne kamate |
| **financial-products** | Proizvodi (uslovi, pravila podobnosti, poreske olakšice), filtriranje proizvoda koji su **podobni za konkretnu imovinu** (tip, vrednost, starost) |
| **investments** | Tržišni instrumenti (ETF, obveznice…) sa istorijskim prinosima i korelacije između njih |
| **profiles** | Investicioni profil korisnika (tolerancija na rizik, nivo iskustva) |
| **portfolios** | Korisnik pravi portfolio od instrumenata (alokacija u %), očekivani prinos se računa kao ponderisani prosek 5-godišnjih prinosa |
| **simulations** | Glavni deo. **Financed** scenario (kredit + ceo iznos uložen u portfolio) i **Self-funding** scenario (bafer od N rata koji se periodično dopunjava iz portfolija, uz praćenje meseca kada se portfolio „istroši“). Simulacija se čuva, a izveštaj se izvozi u PDF |
| **ai** | LLM (Groq) piše analizu simulacije na srpskom, koja se izvozi u PDF |
| **credit-score** | Procena kreditne sposobnosti na osnovu DTI odnosa (dug/prihod) i kategorije rizika, rezultat se čuva kao snapshot |

## 3. Šta trenutno nema upotrebu (mrtav ili poluzavršen kod)

**Backend funkcionalnosti koje frontend ne poziva:**
- Ceo modul **credit-score** (`/credit-score/*`): procena, snapshot-ovi i kategorije. Uz to ga ne koriste ni simulacija ni filter podobnih proizvoda.
- `POST /simulations/ai-analysis` (koristi se samo varijanta koja odmah pravi PDF).
- `GET /financial-products/:id/full-analysis`, zajedno s obračunom poreskih olakšica (`CalculateTaxBenefitsHandler`). Poreska pravila se unose, a nigde u UI-ju se ne prikazuju.
- `GET /investments/ticker/:ticker`, `GET /investments/instrument/:id`, `GET /maintenances/profile/:assetId`, `POST /maintenances/entry`, `POST /maintenances/insurance`, `POST /assets/link-feature`, `GET /documents/user/:userId`, `GET /auth/profile` (isto što i `/users/me`).
- `AppController` / `AppService` („Hello World“) i podrazumevani e2e test koji proverava „Hello World!“.

**Podaci koji se unose, a ne utiču na proračune:**
- **Korelacije instrumenata** imaju ceo CRUD, a nigde se ne koriste (nema računanja rizika ni volatilnosti portfolija).
- **Investicioni profil** (rizik i iskustvo) ne utiče ni na preporuku portfolija ni na ograničenja.
- `avg_yield` postoji za više perioda, a koristi se samo 5-godišnji.

**Frontend:**
- `services/authService.ts` poziva `POST /auth/logout`, koji na backendu **ne postoji**.
- **Mock podaci:** `ClientDashboardOverview` (hardkodovani Porsche i stan), `PortfolioGrowthChart` (izmišljena kriva), `mockDocumentTypes`, `mockIndividualData / mockBusinessData`, `getMockDocuments`.
- Upload dokumenta je simuliran: šalje se samo putanja `storage/users/current_user/<ime>`, a sam fajl se nigde ne čuva.
- Middleware ima prefikse `/business` i `/individual` za koje ne postoje stranice.
- Duplikati: `admin-assets/*Row` i `edit-asset/*Row`, `profile/documents-card` i `user-documents`, dva `MetricCard`-a.
- `console.log(payload)` u registraciji (loguje lozinku u konzolu browsera).

**Zavisnosti i fajlovi:**
- `@google/genai` i `passport-local` se ne koriste. `@faker-js/faker` je u `dependencies`, a treba samo za seed (pripada `devDependencies`).
- Root `package.json` (`pdfkit`) nema svrhu, jer backend ima svoj.
- U git-u su commitovani: root `node_modules/`, `client/D:\Diplomski...\.next/...` (build artefakti sa pokvarenom putanjom), `__azurite_db_queue__*.json` i `__queuestorage__`.
- Dve migracije sa istim imenom (`AddUniqueToCategoryName`), a uz to je uključen `synchronize: true`, pa migracije praktično nemaju ulogu.

## 4. Kritične greške koje treba ispraviti

### Bezbednost (prioritet 1)
1. **`POST /users/register/admin` je `@Public()`**: bilo ko može sebi da napravi admin nalog. Treba ga zaštititi s `@Roles('admin')` ili ga ukloniti i admina kreirati kroz seed/CLI.
2. **Admin endpointi bez `@Roles`**, kojima može da pristupi svaki ulogovani korisnik: `DELETE/PATCH /index-rates/:id`, `DELETE/PATCH /investments/:id`, CRUD nad `/investments/correlations`, `POST /maintenances/entry`, `POST /maintenances/insurance`.
3. **IDOR** (pristup tuđim podacima):
   - `GET /credit-score/snapshots/user/:userId` i `GET /documents/:id` ne proveravaju vlasnika.
   - Simulacije primaju `portfolioId` bez provere da li portfolio pripada korisniku.
4. `JWT_SECRET || 'fallback'`: ako `.env` nedostaje, tokeni se potpisuju poznatim ključem. Aplikacija treba da odbije start bez tajne.
5. Token je u `localStorage` i u cookie-ju koji nije `httpOnly`, pa je ranjiv na XSS. Bolje je koristiti httpOnly cookie koji postavlja backend.
6. Lozinke u `docker-compose.yml` (`lozinka`), CORS hardkodovan na `localhost:3001`, nema rate limita na `/auth/login`.
7. `RolesGuard` se dodaje ručno po kontroleru, pa je lako zaboraviti ga. Bolje je da bude globalni `APP_GUARD` (kao JWT guard).

### Logika i proračuni
- **Deljenje nulom:** anuitetska formula pri kamati 0% vraća `NaN`, a DTI kada je prihod 0 daje `Infinity`.
- **Nekonzistentne kamate:** amortizacija koristi `nominal + index`, a credit score koristi `effective_interest_rate`.
- **Nekonzistentna cena:** podobnost proizvoda gleda `base_price`, a simulacija `total_price`.
- `determineCategory` traži prvu odgovarajuću kategoriju bez `ORDER BY`, pa rezultat zavisi od redosleda u bazi.
- `saveRejectedSnapshot` koristi `score_category_id || 1` (ID koji možda ne postoji).
- Credit score ne prima `tenureMonths <= max_tenure` i ne proverava minimalno učešće.
- **Financed scenario:** ceo principal se „investira“, a rate se plaćaju iz džepa. Oportunitetni trošak tih rata se ne računa, pa je `netBenefit` precenjen.
- Model je potpuno deterministički: fiksan prosečan prinos svakog meseca, bez poreza na kapitalnu dobit, inflacije, provizija i volatilnosti. Zbog toga self-funding izgleda bolje nego što realno jeste.

### Tehnički dug
- `synchronize: true` u produkciji može da obriše kolone. Treba isključiti i preći na migracije.
- Nema testova: ni jedan `*.spec.ts`, a finansijska logika najviše traži unit testove.
- `AiAnalysisHandler` u konstruktoru poziva `groq.models.list()` (mrežni poziv pri svakom startu) i koristi `process.env` umesto `ConfigService`.
- LLM-u se naređuje da piše bez dijakritika, jer standardni PDFKit font (Helvetica) ne podržava č/ć/š/ž/đ. Pravo rešenje je ugraditi TTF font (npr. Noto Sans ili DejaVu) i dozvoliti normalan srpski.
- AI PDF zove LLM pri svakom preuzimanju, bez keširanja.
- Novac se čuva kao `number`/float. Bolje je `decimal` + biblioteka (`decimal.js`) ili celobrojni centi.
- Fajl `get-assets,controller.ts` ima zarez u imenu, a postoje i slovne greške: `decepriation`, `levet`, `Rist`, `Intrument`, `ai.modules.ts`.
- `data-source.ts` ručno ponavlja listu entiteta (treba glob), a postoje i duple putanje do istih podataka (`/auth/profile` i `/users/me`).
- Na frontendu se svaki hook ručno piše kroz `useEffect` + `useState`. **TanStack Query** bi dao keširanje, retry i invalidaciju, uz manje koda.
- Nema Swagger/OpenAPI dokumentacije, a tipovi na frontendu se pišu ručno i nisu sinhronizovani s DTO-ovima.

## 5. Tehnička unapređenja (efikasnost i kvalitet)

| Oblast | Predlog |
|---|---|
| API dokumentacija | `@nestjs/swagger` + generisanje TS klijenta (`openapi-typescript`) za frontend |
| Testovi | Jest unit testovi za amortizaciju, self-funding, DTI i podobnost. Playwright za glavne tokove |
| Baza | Migracije umesto `synchronize`, indeksi na FK i kolone po kojima se filtrira (`asset_type`, `is_active`, `user_id`), `decimal` tipovi |
| Performanse | Simulacija učitava proizvod 2–3 puta (handler, amortizacija, portfolio), pa treba jedan upit sa relacijama. Keš (Redis/in-memory) za šifarnike: index rates, tipovi, kategorije |
| Konfiguracija | Validacija `.env` šeme (Joi/zod) na startu, `ConfigService` svuda, CORS i URL-ovi iz env-a |
| Bezbednost | `helmet`, `@nestjs/throttler`, refresh tokeni, httpOnly cookie, globalni RolesGuard, provera vlasništva u zajedničkom guard-u/servisu |
| Fajlovi | Pravi upload (multer → S3/Azure Blob/MinIO), validacija tipa i veličine, potpisani URL-ovi za preuzimanje |
| Logovanje | Nest `Logger` ili `pino` umesto `console.log`, korelacioni ID po zahtevu |
| AI | Keširanje analize po simulaciji (kolona u `simulation_results`), timeout/retry, model i ključ iz konfiguracije, structured output (JSON → šablon) umesto slobodnog markdown-a |
| PDF | Unicode font, zajednički PDF layout servis za oba izveštaja (sad je kod dupliran u dva handlera od ~240 linija) |
| Frontend | TanStack Query, zajednički `Row`/`MetricCard` komponente, server komponente za javne stranice, error boundary po sekciji |
| DevOps | Očistiti repo (root `node_modules`, `.next`, azurite) i proširiti `.gitignore`. CI (lint + test + build na GitHub Actions), produkcioni Dockerfile-ovi (multi-stage), healthcheck endpoint |

## 6. Unapređenje modela i proračuna (domen)

- **Monte Carlo simulacija** self-fundinga, uz korišćenje već postojećih korelacija i volatilnosti instrumenata. Rezultat je verovatnoća uspeha („82% scenarija pokriva sve rate“) umesto jednog broja.
- **Stres testovi:** pad tržišta od 20–30% u prvoj godini, rast EURIBOR-a za +2 p.p., gubitak prihoda.
- Porez na kapitalnu dobit i dividende, inflacija, ulazne i upravljačke provizije fondova, troškovi obrade kredita. *(Urađeno: porez na kapitalnu dobit, provizija na kupovinu i prodaju i trošak obrade.)*
- Uključiti **TCO** (održavanje, osiguranje, amortizacija vrednosti) u poređenje „keš vs. finansiranje vs. self-funding“. Svi podaci već postoje u sistemu.
- Pravo poređenje oportunitetnog troška (šta bi se desilo da se rate ulažu).
- Ostatak vrednosti imovine na kraju perioda (iz `market` modula) uračunat u neto ishod.
- Poreski štit za pravna lica (već modelovan kroz `tax_rules`) treba prikazati u rezultatu simulacije. *(Urađeno; ušteda se prikazuje kao razlika u odnosu na kupovinu za keš, uz kamatu posle poreza.)*

## 7. Nove funkcionalnosti

**Za korisnika:**
- **Uporedni prikaz** 2–4 simulacije (različiti proizvodi, rokovi, portfolija) jedan pored drugog.
- **Preporuka portfolija** na osnovu investicionog profila (rizik i iskustvo već postoje).
- **Kreditna sposobnost u UI-ju:** korisnik pre simulacije vidi da li prolazi DTI za izabrani proizvod. Lista podobnih proizvoda filtrira se i po korisniku, ne samo po imovini.
- Interaktivni amortizacioni plan (tabela po mesecima + grafikon), CSV/Excel izvoz.
- Pravi dashboard: sačuvane simulacije, stvarni grafikon rasta portfolija, notifikacije.
- „Šta ako“ slideri sa trenutnim preračunavanjem (debounce), deljenje simulacije linkom.
- Notifikacije (email/in-app): dokument verifikovan ili odbijen, promena referentne stope koja utiče na varijabilnu ratu.
- AI chat asistent nad konkretnom simulacijom („šta ako povećam učešće na 30%?“).
- Reset lozinke, verifikacija email-a, 2FA.

**Za admina i poslovni deo:**
- **Zahtev za finansiranje:** iz simulacije korisnik šalje zahtev provajderu (lead generation). To je osnova za monetizaciju.
- Portal za provajdere (banke): sami održavaju svoje proizvode i vide pristigle zahteve.
- Automatsko ažuriranje index stopa (EURIBOR/BELIBOR API) i cena instrumenata (tržišni API) kroz cron.
- Analitika: najtraženija imovina, najčešće birani proizvodi, konverzija od simulacije do zahteva.
- Audit log admin akcija, uključujući verifikaciju dokumenata.
- Integracija sa katalozima vozila i nekretnina (uvoz oglasa umesto ručnog unosa imovine).
- Višejezičnost (sr/en) i više valuta sa kursnom listom.

## 8. Poslovna unapređenja

- **Model prihoda:** provizija po realizovanom zahtevu (lead fee), premium plan (Monte Carlo, neograničeni AI izveštaji, uporedni prikazi), B2B licenca za banke i lizing kuće (white-label kalkulator).
- **Poverenje i usklađenost:** jasno odricanje odgovornosti da ovo nije investicioni savet, GDPR (saglasnosti, brisanje naloga, izvoz podataka), enkripcija dokumenata, usklađenost sa propisima NBS i ZZPL.
- **Transparentnost rizika:** prikazivati najgori i prosečni scenario, ne samo očekivani, jer self-funding može da navede korisnike na preterano optimističnu odluku.
- **Segmentacija:** posebni tokovi za pravna lica (poreski štit, EBITDA, flote vozila) i za fizička lica (stan, auto).
- **Onboarding:** landing kalkulator → registracija → popunjen profil → prva simulacija. Pratiti gde korisnici odustaju.

## 9. Predloženi redosled rada

1. **Odmah:** zatvoriti javnu registraciju admina, dodati `@Roles` na nezaštićene rute, ispraviti IDOR-e, ukloniti `'fallback'` tajnu, očistiti repo.
2. **Kratkoročno:** ispraviti deljenje nulom i nekonzistentne kamate/cene, uvesti unit testove za proračune, ukloniti mock podatke, uvesti pravi upload fajlova, Unicode font u PDF-u.
3. **Srednjoročno:** povezati credit score sa UI-jem i podobnošću, Swagger, TanStack Query, migracije, keširanje AI analize.
4. **Dugoročno:** Monte Carlo i stres testovi, zahtevi ka provajderima, automatsko ažuriranje tržišnih podataka, monetizacija.
