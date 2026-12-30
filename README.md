# LeaseWise

Platforma za simulaciju finansiranja imovine (vozila, nekretnine). Poredi kupovinu za keš, lizing/kredit i **self-funding**: rate se pokrivaju iz prinosa investicionog portfolija uz cash buffer. Uz to računa TCO (održavanje, osiguranje, pad vrednosti), poreski štit za pravna lica, podobnost proizvoda (DTI, investicioni profil), Monte Carlo i stres testove, i rezultat objašnjava rečima, na strani i u PDF-u (AI).

| Deo | Tehnologije |
|---|---|
| `server/` | NestJS 11, TypeORM (migracije), PostgreSQL 15, JWT i refresh token u httpOnly cookie-jima, PDFKit (DejaVu font), Groq LLM, Jest |
| `client/` | Next.js 16 (App Router), React 19, TanStack Query, Tailwind 4, Recharts |

**Učite softver ili ga pokazujete nekome?** Krenite od [`UPUTSTVO.md`](UPUTSTVO.md): pojmovi, primer sa brojevima, vodič po ulogama i pitanja za odbranu.

Arhitektura, pravila za izmene i istorija faza su u [`CLAUDE.md`](CLAUDE.md), a početna analiza u [`ANALIZA_PROJEKTA.md`](ANALIZA_PROJEKTA.md).

## Pokretanje (Docker Compose)

1. Konfiguracija:
   ```bash
   cp server/.env.example server/.env
   ```
   U `server/.env` popuni `DB_PASSWORD` (u `docker-compose.yml` je `lozinka`), `JWT_SECRET` i `GROQ_API_KEY`, a za Docker postavi `DB_HOST=db`. Backend ne startuje ako obavezna vrednost fali: poruka tačno kaže koja (`src/config/env.validation.ts`).
2. Start:
   ```bash
   docker compose up -d --build
   ```
   Servisi:

   | Servis | Adresa |
   |---|---|
   | frontend | http://localhost:3001 |
   | backend | http://localhost:3000 |
   | pgAdmin | http://localhost:5050 |
   | PostgreSQL | `localhost:5432` |

3. **Posle izmene `package.json`** (novi ili uklonjeni paket) obavezno pokreni sa `-V`:
   ```bash
   docker compose up -d --build -V backend frontend
   ```
   Kontejner čuva `node_modules` u anonimnom volumenu. Bez `-V` ostaje stari skup paketa, pa build pada, na primer na „Cannot find module“.
4. **Email** (zaboravljena lozinka i potvrda adrese): bez `MAIL_URL` se ništa ne šalje, već se svaka poruka čuva kao HTML u `server/storage/outbox`. Otvori najnoviji fajl i klikni na link. Za pravo slanje, npr. preko Gmail naloga sa lozinkom za aplikacije (`smtps://nalog%40gmail.com:LOZINKA@smtp.gmail.com:465`), upiši `MAIL_URL`, `MAIL_FROM` i `APP_URL` u `server/.env` (u produkciji su obavezni), pa pokreni `docker compose up -d backend`, jer običan restart ne čita nov `.env`.
5. Na Windows-u bind mount ne okida uvek watch. Ako se izmena koda ne vidi, pokreni `docker restart leasewise-backend`.

Bez Docker-a: `cd server && npm i && npm run start:dev` i `cd client && npm i && npm run dev`, uz `DB_HOST=localhost`.

## Baza i migracije

- **Šema se pravi samo migracijama** (`server/src/database/migrations`). `synchronize` je isključen, a u produkciji je zabranjen.
- **Pri startu** backend sam primenjuje migracije koje čekaju (`DB_MIGRATIONS_RUN=true`). Ručno:
  ```bash
  cd server
  DB_HOST=localhost npm run migration:run   # sa hosta prema Docker bazi
  ```
- **Provera da je šema jednaka entitetima:**
  ```bash
  npx ts-node -r tsconfig-paths/register ./node_modules/typeorm/cli.js migration:generate -d src/data-source.ts --check src/database/migrations/Check
  ```
  Očekivan izlaz je „No changes in database schema were found“.
- **Nova izmena entiteta:**
  ```bash
  npm run migration:generate -- src/database/migrations/<Naziv>
  ```
  Zatim pregledaj SQL i pokreni `npm run migration:run`.
- **Demo podaci:**
  ```bash
  DB_HOST=localhost npm run seed
  ```
  Pažnja: seed **briše** postojeće korisnike, proizvode i portfolije (`TRUNCATE ... CASCADE`) i puni ih iznova.

## API dokumentacija

Swagger UI je na http://localhost:3000/api/docs, a OpenAPI JSON na `/api/docs-json`. Podrazumevano je uključen samo kada je `NODE_ENV=development`, a drugde uz `SWAGGER_ENABLED=true`. Za pozive iz Swagger-a prvo se prijavi preko `POST /auth/login`, jer browser posle toga sam šalje cookie `token`.

## Uloge i demo nalozi

| Uloga | Demo nalog (posle `npm run seed`) | Šta vidi |
|---|---|---|
| `admin` | `admin@leasewise.com` | `/admin`: korisnici, verifikacija dokumenata, proizvodi, provajderi, instrumenti, korelacije, indeksne stope, kategorije |
| `individual` | `individual@test.com` | `/dashboard`: pregled naloga, profil, simulacije, portfoliji, dokumenti |
| `business` | `business@test.com` | isto kao `individual`, uz PDV/porez na dobit (poreski štit) |

Lozinka svih demo naloga je `lozinka123`. To važi **samo za lokalni seed**; u bilo kom deljenom okruženju promeni je ili ne pokreći seed. Seed pravi i 10 nasumičnih korisnika (faker).

Bezbednost:
- Uloga se nikad ne prima od klijenta.
- Globalni guardovi su `JwtAuthGuard` i `RolesGuard`.
- Pristup tuđim resursima vraća 403 (`assertOwnerOrAdmin`).
- Login i rute za lozinku i potvrdu emaila imaju rate limit 5/min, a AI rute imaju limit po korisniku.
- Linkovi iz emaila važe jednom (nova lozinka jedan sat, potvrda adrese tri dana), a u bazi je samo njihov heš. Odgovor na zaboravljenu lozinku je isti i kada nalog ne postoji.
- JWT traje 15 minuta, a obnavlja se refresh tokenom koji se menja pri svakom korišćenju. Prijava ističe posle 7 dana bez korišćenja, najkasnije posle 30. Ako se stari refresh token pojavi ponovo, prijava se gasi.
- Prijava i registracija rade i preko Google-a. U `server/.env` upiši `GOOGLE_CLIENT_ID` i `GOOGLE_CLIENT_SECRET` (Google Cloud konzola, OAuth klijent „Web application“, adresa za povratak `http://localhost:3000/auth/google/callback`). Dok je aplikacija kod Google-a u režimu „Testing“, adrese se dodaju pod „Test users“.
- Lozinka se menja na „Moj profil“ uz trenutnu lozinku, ili preko linka sa emaila kada je zaboravljena. U oba slučaja se odjavljuju svi uređaji i stiže obaveštenje na email.
- Odjava, promena lozinke i deaktivacija naloga važe odmah, i pre isteka JWT-a.
- Na „Moj profil“ korisnik vidi uređaje na kojima je prijavljen i može svaki da odjavi. Čuva se samo naziv pregledača i sistema, bez IP adrese. Administrator nema tu stranu.

## Testovi i provere

```bash
cd server && npm run build && npx jest && npx eslint src
cd client && npx eslint && npx tsc --noEmit && npx next build
```

## Ograničenja modela (za diskusiju)

Rezultati su **edukativna simulacija, a ne finansijski savet**.

- **Prinosi i rizik:** deterministička putanja koristi očekivani godišnji prinos portfolija.
  - Za svaki instrument uzima se niži od istorijskih proseka za 5 i 10 godina (`expected-return.ts`). To je oprezna procena iz prošlosti, a ne prognoza.
  - Monte Carlo uzorkuje mesečne prinose iz normalne raspodele (Box–Muller), sa korelacijama iz tabele `market_correlations` (Cholesky).
  - Debeli repovi, promena režima tržišta i promenljive korelacije nisu modelovani.
  - Kada fale parovi korelacija, koristi se fallback (`partial_correlation` / `independent`), a odgovor to navodi.
  - Seed (podrazumevano 42) čini rezultat ponovljivim; to nije prognoza.
- **Stres testovi** su fiksni šokovi: pad tržišta 20/30%, stopa +2 p.p., pad prihoda 30/100%. To nisu istorijski scenariji.
- **Krediti i podobnost:** rata se računa anuitetno iz nominalne stope (uz indeks kod varijabilnih proizvoda), a EKS je samo informativan.
  - Podobnost se zasniva na DTI-ju iz prihoda i dugova koje korisnik unese; istorija otplate i kreditni biro nisu uključeni.
  - Podobnost je savetodavna i ne blokira simulaciju.
- **Vrednost imovine:** kriva je stopa za prvu godinu plus prosečna godišnja stopa po tržišnoj kategoriji. Evidentirano održavanje usporava pad vrednosti fiksnim faktorom.
- **Porez i provizija na ulaganja:** na zaradu se plaća 15% pri prodaji, a na svaku kupovinu i prodaju provizija (podrazumevano 0,5%, menja se u formi za simulaciju).
  - Porez se skida odmah pri prodaji, nabavna cena je prosečna, a gubitak umanjuje kasniju zaradu istog ulaganja.
  - Poreski izuzeci (na primer za pojedine državne obveznice), porez na dividende i godišnje naknade fondova se ne računaju posebno.
  - Simulacije sačuvane pre ove izmene zadržavaju stare brojeve, uz napomenu u izveštaju.
- **Koliko imate na kraju:** vozilo i novac posle poslednje rate, uz keš i uz finansiranje. Kupac za keš ulaže isti iznos koji drugi kupac plaća iz džepa, pod istim uslovima. Dok traje otplata, od stanja se oduzima preostali dug, bez naknade za prevremenu otplatu.
- **Ako prodate vozilo ranije:** od kog meseca vrednost vozila pokriva preostali dug, i uz 10% nižu cenu od procene, i koliko najviše nedostaje. Naknada za prevremenu otplatu nije uračunata. Kod operativnog lizinga se ne prikazuje, jer vozilo nije vaše.
- **Ako vratite dug pre roka:** koliko se uštedi posle naknade, za svaki mesec, da li bi ulaganje istog novca donelo više i do koje kamate se isplati refinansiranje. Za fizička lica i preduzetnike računa se najveća naknada koju zakon dozvoljava, pa stvarna može da bude manja. Za firme je pretpostavka 3% preostalog duga, a tačan iznos je u ugovoru. Uticaj na porez firme nije uračunat.
- **Koliko košta sigurnost keša:** koliko kupac za keš na kraju ima manje (ili više) nego uz kredit ili finansijski lizing, i šta se menja ako tržište podbaci.
- **Ako novac uložite u svoj posao (firme):** koliko posao mora da donosi da bi finansiranje bilo bolje od keša, sa uračunatim porezom na dobit. Za paušalce obračun nije tačan.
- **Ako vozilo zarađuje (firme):** za taksi, dostavu i iznajmljivanje, da li zarada vozila pokriva ratu, servise i osiguranje. Nisu uračunati brže trošenje vozila zbog veće kilometraže ni skuplje osiguranje.
- **Do koje zakupnine se zakup isplati:** mesečni iznos do kog je zakup bolji od svakog načina kupovine, uz isto učešće i rok, bez učešća, i kada su u ceni servisi i osiguranje. Nisu uračunati ograničenje kilometraže, naknade pri vraćanju vozila i porez firme.
- **Rata i plata kroz godine:** koliki deo plate ide na ratu ako plata ne raste, ako prati cene (3% godišnje) i ako raste brže (6%). Rast je pretpostavka. Za firme se ne prikazuje.
- **Keš, kredit i lizing uporedo:** za isto vozilo, učešće i rok, po tome koliko imate na kraju. Svi kreću od istog novca, a ponude su one iz trenutka simulacije. Kod operativnog lizinga nisu uračunati ograničenje kilometraže i naknade pri vraćanju vozila, a poreska razlika za firme je prikazana posebno.
- **Ako dođe kriza:** krize iz 2008. i 2020. od prvog meseca plana (stvarna mesečna kretanja cena, preračunata u evre) i pad ulaganja 15% uz rast promenljive kamate 2 procentna poena. Za svaku simulaciju piše koliko ulaganje padne, koliko meseci novac plaća rate bez ijednog prihoda i kakav je ishod prema kešu. Krize su svrstane po klasama ulaganja, a ne po pojedinačnim instrumentima, pa je pad procena. Za akcije je uzet S&P 500. Kripto 2008. nije postojao, pa je uzet njegov pad iz 2018.
- **Moje finansiranje** (`/dashboard/finansiranje`): korisnik unese kredit ili lizing koji već otplaćuje i vidi da li se isplati da ga zameni jeftinijim kreditom iz ponude, posle naknade i obrade. Server na svakih 6 sati proverava EURIBOR (mesečni prosek Evropske centralne banke, besplatno i bez ključa) i ponude, pa javlja na sajtu i, uz potvrđenu adresu, emailom. Stanje duga je procena, a naša granica je ušteda od najmanje 200 €. Isključuje se preko `MONITORING_ENABLED=false`.
- **Moj finansijski plan** (`/dashboard/plan`): profil, izabrana simulacija i finansiranja koja se prate, složeni u korake sa datumima, na strani i kao PDF. Pokazuje i šta bi bilo kada bi se posle poslednje rate isti iznos i dalje ulagao. Firme dobijaju i porez i zaradu vozila. Plan je informativan, polazi od potpisivanja istog meseca, a rezerva ne uključuje troškove života.
- **Partneri** (`/partner`): zaposleni u banci ili lizing kući sam unosi i objavljuje ponude svoje kuće, a svaka izmena se beleži. Nalog otvara administrator (`/admin/partneri`), a partner lozinku postavlja preko linka iz emaila.
- **Upiti** (`/dashboard/upiti`): kupac šalje upit banci ili lizing kući sa strane ponude ili iz simulacije. Pre slanja vidi tačno koje podatke šalje i daje saglasnost, a upit može da povuče. Radi samo za kuće koje imaju nalog partnera.
- **Upiti kod partnera** (`/partner/upiti`): spisak po stanjima (nov, kontaktiran, ponuda poslata, zaključen, odbijen, povučen) i izvoz u CSV za Excel. Kuća dobija email za nov i povučen upit, a kupac na sajtu vidi svaku promenu stanja.
- **Strana partnera** (`/p/<naziv>`, uređuje se na `/partner/strana`): kuća ili auto-salon dobija javnu stranu sa svojim logom, bojom, kontaktom i kalkulatorom rate, i deli je linkom ili QR kodom. Kuća prikazuje samo svoje ponude, a salon kuće koje izabere.
- **Statistika** (`/partner/statistika`, `/admin/statistika`): koliko je puta otvorena strana partnera i svaka ponuda, i koliko je bilo simulacija, upita i dogovora. Čuvaju se samo dnevni zbirovi, bez podataka o kupcima, a šta kupci traže prikazuje se tek od pet različitih kupaca.
- **Preporuke:** potreban prinos važi za stalan prinos iz godine u godinu. Drugo učešće i rok prikazani su uz očekivani i uz upola manji prinos, a predlozi za sigurniji self-funding ciljaju 80 od 100 uspešnih tokova u Monte Carlo analizi.
- **Koji auto mogu:** računa sa celom unetom ušteđevinom i stalnim prinosom (podrazumevano 4%), pa je procena, a ne ponuda. Mesečni iznos je razložen na ratu, servise i osiguranje. Gorivo nije uračunato, a pored piše procena za 1.000 km mesečno. Vozila bez kaska u katalogu su označena, jer su im troškovi zato niži. Prihodi se ne proveravaju, a rizik prinosa pokazuje tek simulacija.
- **Zaduženost:** upozorenje kreće od 40% prihoda, a granice ponuda (45% i 50%) su uneti podaci i nisu potvrđene kod banaka. Predlog drugog učešća ili roka znači da rata staje u granicu, a ne da će banka odobriti zahtev. Kod self-fundinga se računa cela rata, iako je plaća portfolio.
- **Kartice i minus:** 5% odobrenog limita računa se kao mesečna obaveza, i kada se limit ne koristi. To je praksa o kojoj pišu domaći mediji, a ne propis, pa konkretna banka može da računa drugačije.
- **Firme:** umesto udela prihoda gleda se koliko puta zarada pokriva sve rate (DSCR). Granice 1,25 i 1,5 su uobičajene vrednosti iz stranih izvora i nisu potvrđene kod domaćih banaka. Porez se procenjuje iz neto dobiti (15%), a bez nje se ne oduzima, pa firma deluje sposobnija nego što jeste.
- **Upitnik o riziku:** pravila (kako odgovori ograničavaju rizik, važenje od godinu dana) su naša i nisu stručno potvrđena. Upitnik nije investicioni savet niti procena po propisima. Odgovor o roku se poredi sa gornjom granicom („za 1 do 3 godine“ je 36 meseci), pa novac može zatrebati i ranije.
- **Ocena spremnosti (A–D):** pragovi (30% i 40% prihoda na rate, 1, 3 i 6 meseci rezerve, 10%, 20% i 30% učešća, dužina staža i poslovanja) su naši i nisu preuzeti ni od jedne banke. Ocena nije kreditni rejting, ne predviđa odluku banke i ne menja kamatu. Podaci su onakvi kakve je korisnik uneo.
- **Potvrda prihoda i PIB:** oznaka „Prihod potvrđen dokumentom“ znači da je administrator uporedio dokument sa iznosom na profilu, a ne da je proverena verodostojnost dokumenta. Kontrolna cifra PIB-a hvata greške u kucanju, ali ne potvrđuje da firma postoji (za to je potreban APR).
- **Porezi:** PDV 20% i porez na dobit 15% (srpski propisi, pojednostavljeno) primenjuju se samo za pravna lica.
  - Poreska ušteda uz finansiranje poredi se sa uštedom pri kupovini za keš. Razliku prave samo kamata i trošak obrade.
  - Pretpostavlja se da firma ima oporezivu dobit, a da rashod po osnovu vozila odgovara njegovom padu vrednosti (ne poreskim stopama amortizacije).
  - Odbitak PDV-a je za sve ponude 0%, jer ga za putničke automobile uglavnom nema.
  - Razlika nije uračunata u poređenje sa kešom, a pravila treba da potvrdi poreski savetnik.
- **AI objašnjenje** („Šta ovo znači za vas“ na strani sačuvane simulacije i u PDF-u) prepričava zaključak i brojeve koje je izračunao server.
  - Tekst sa brojem koji nismo izračunali, bez nekog upozorenja ili sa suprotnim zaključkom se odbija. Manje jezičke greške su i dalje moguće.
  - Radi na besplatnom Groq planu: 100 zahteva dnevno po modelu, za sve korisnike zajedno. Kada AI nije dostupan, prikazuje se gotov tekst sa istim brojevima.
  - Svaki korisnik ima 5 AI objašnjenja mesečno (`AI_EXPLANATIONS_PER_MONTH`), posle toga dobija gotov tekst. Neuspeo pokušaj i već napisan tekst se ne broje.
  - AI-ju se ne šalju ime, email, plata ni ušteđevina. Napisan tekst se čuva uz simulaciju.
- **Podaci** u seed-u su ilustrativni: cene, prinosi i stope nisu tržišni podaci u realnom vremenu.
- **Tehnička ograničenja:**
  - Rate limit je u memoriji jednog procesa: resetuje se pri restartu i ne deli se između instanci.
  - Nepotvrđen email se samo prikazuje kao podsetnik i ništa ne zaključava. Neuspelo slanje emaila se ne ponavlja samo, već korisnik traži nov link.
  - Dokumenti se čuvaju na lokalnom disku (`server/storage/uploads`), bez antivirusnog skeniranja.
  - Seed dokumenti nemaju stvarne fajlove, pa njihovo otvaranje vraća 404.
