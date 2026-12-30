# LeaseWise: uputstvo za učenje i isprobavanje

Ovo je vodič kroz ceo softver: šta radi, gde da kliknete, šta znače brojevi i gde je to u kodu. Pokretanje i podešavanja su u [`README.md`](README.md), a pravila za rad na kodu u [`CLAUDE.md`](CLAUDE.md).

**Kako da ga koristite.** Prođite redom delove 1, 2 i 3. Deo 4 čitajte uz otvoren sajt, ulogu po ulogu. Delovi 5 i 6 su za razumevanje koda i pripremu za odbranu.

1. [Šta softver radi](#1-šta-softver-radi)
2. [Pojmovi koje treba da znate](#2-pojmovi-koje-treba-da-znate)
3. [Jedan primer od početka do kraja](#3-jedan-primer-od-početka-do-kraja)
4. [Vodič kroz sajt po ulogama](#4-vodič-kroz-sajt-po-ulogama)
5. [Kako radi ispod haube](#5-kako-radi-ispod-haube)
6. [Pitanja koja može da postavi komisija](#6-pitanja-koja-može-da-postavi-komisija)
7. [Kada nešto ne radi](#7-kada-nešto-ne-radi)

## Pre početka

- Sajt je na `http://localhost:3001`, a server na `http://localhost:3000`. Kako se pokreću piše u [`README.md`](README.md#pokretanje-docker-compose).
- Demo nalozi i njihova lozinka su u [`README.md`](README.md#uloge-i-demo-nalozi): `individual@test.com` (kupac), `business@test.com` (firma) i `admin@leasewise.com` (administrator).
- **Ne pokrećite `npm run seed`.** Briše korisnike, ponude i portfolije i vraća početne demo podatke.
- **Ako je `MAIL_URL` podešen, emailovi se stvarno šalju.** Za probne naloge koristite svoju adresu sa dodatkom, na primer `vaseime+partner@gmail.com`. Poruke stižu u isto sanduče.

---

## 1. Šta softver radi

LeaseWise odgovara na pitanje: **kako da platim auto, a da na kraju imam što više?**

Poredi tri puta do istog vozila:

| Put | Šta se dešava sa novcem |
|---|---|
| **Keš** | Date celu cenu odmah. Nemate ratu, ali nemate ni taj novac. |
| **Kredit ili lizing** | Date učešće, a ratu plaćate iz plate. Novac koji niste dali za auto ostaje uložen i zarađuje. |
| **Self-funding** | Date učešće, a ostatak uložite. **Rate plaća uloženi novac**, a ne plata. |

Self-funding je glavna ideja platforme. Uspeva kada ulaganje zaradi više nego što koštaju kamata, porez i provizija. Zato softver ne kaže samo „isplati se“ ili „ne isplati se“, već i **koliko je to verovatno** i šta se dešava kada tržište padne.

**Najvažnije pravilo za čitanje rezultata:** sve se poredi sa kešom. „342 € skuplje“ znači da na kraju imate 342 € manje nego da ste auto platili odmah.

---

## 2. Pojmovi koje treba da znate

### Kredit i lizing

- **Učešće:** deo cene koji plaćate odmah. Za auto od 20.300 € učešće od 20% je 4.060 €.
- **Nominalna kamata:** kamata iz ugovora. Iz nje se računa rata.
- **EKS (efektivna kamatna stopa):** kamata zajedno sa troškovima, za poređenje ponuda. Kod nas je samo informacija i ne ulazi u obračun rate.
- **Fiksna i promenljiva kamata:** fiksna je ista do kraja. Promenljiva je zbir marže i EURIBOR-a, pa rata može da poraste.
- **EURIBOR:** kamata po kojoj evropske banke pozajmljuju jedna drugoj. Softver uzima mesečni prosek od Evropske centralne banke.
- **Anuitet:** jednaka rata svakog meseca. Na početku je u njoj više kamate, a na kraju više glavnice.
- **Finansijski lizing:** otplaćujete celu cenu i vozilo na kraju postaje vaše.
- **Operativni lizing:** zakup. Plaćate samo ono što vozilo izgubi na vrednosti, uz kamatu, i na kraju ga vraćate. Zato je rata mnogo niža, ali vam vozilo ne ostaje.
- **DTI (zaduženost):** koliki deo prihoda ide na sve rate zajedno. Sa 1.250 € prihoda i 430 € rata to je oko 34%.
- **DSCR:** isto pitanje za firme, ali obrnuto: koliko puta zarada firme pokriva sve rate. Ispod 1,25 je premalo.

### Ulaganje

- **Portfolio:** skup ulaganja sa procentima, na primer 45% akcije, 20% obveznice, 15% zlato.
- **Očekivani prinos:** koliko ulaganje prosečno zaradi godišnje. Uzima se **niži** od proseka za 5 i 10 godina, da jedan dobar period ne postane prognoza.
- **Volatilnost:** koliko prinos odstupa od proseka. Veća volatilnost znači neizvesniji ishod.
- **Korelacija:** koliko se dva ulaganja kreću zajedno: 1 je isto, 0 nepovezano, -1 suprotno. Portfolio je mirniji kada se delovi ne kreću zajedno.
- **Porez i provizija:** 15% na zaradu pri prodaji i 0,5% na svaku kupovinu i prodaju.
- **Rezerva:** novac za nekoliko rata koji stoji sa strane i ne ulaže se. Podrazumevano su dve rate.

### Obračun

- **TCO (ukupan trošak vlasništva):** cena, obrada, osiguranje i servisi, umanjeni za vrednost koju auto ima na kraju.
- **Oportunitetni trošak:** zarada koje se odričete. Ako 310 € mesečno dajete za ratu, taj novac niste uložili. Bez toga bi kredit uvek izgledao bolje nego što jeste.
- **Monte Carlo:** softver 1.000 puta „odigra“ budućnost sa slučajnim kretanjem tržišta i prebroji koliko je puta novac bio dovoljan. Rezultat je, na primer, „41 od 100“.
- **Loš, osrednji i dobar ishod (p10, p50, p90):** od lošeg je gore samo 10% slučajeva, a od dobrog bolje samo 10%.
- **Stres test:** računa šta bi bilo kada bi se desio jedan određen loš događaj, na primer pad tržišta od 20%.

---

## 3. Jedan primer od početka do kraja

Brojevi su iz same aplikacije, od **30. 12. 2026**, za demo nalog kupca. Ako se u međuvremenu promene cena, ponuda, portfolio, profil ili EURIBOR, dobićete druge iznose. To je u redu: bitno je da razumete odakle dolaze.

### Korak 1: izaberite vozilo

Prijavite se kao kupac, pa otvorite **Vozila** i izaberite **Renault Clio**.

- Cena je **20.300 €**: osnovnih 19.500 €, parking senzori 300 € i LED svetla 500 €.
- „Koliko košta da ga vozite?“ pokazuje trošak i bez kredita: pad vrednosti, održavanje i osiguranje.

### Korak 2: izaberite ponudu

Kliknite na **Izaberite finansiranje**. Ostavite učešće 20% i rok 60 meseci.

- Ponude su podeljene na „Vozilo ostaje vaše“ i „Vozilo vraćate na kraju“, jer im rate nisu uporedive.
- Prva u prvoj grupi je **Intesa Sanpaolo, finansijski lizing**: 310 € mesečno, kamata 5,49%.

Otvorite je. Vidite koliko plaćate ukupno:

| Stavka | Iznos |
|---|---|
| Učešće, 20% | 4.060 € |
| Rate, 60 × 310,13 € | 18.608 € |
| Trošak obrade, 1% | 162 € |
| **Ukupno** | **22.830 €** |

To je 2.530 € više od cene vozila. Ispod je i ocena **„Koliko ste spremni za zahtev“** (ovde B) sa savetom šta je popravlja.

**Odakle rata od 310,13 €?** Pozajmljujete 20.300 − 4.060 = 16.240 €. Mesečna kamata je 5,49% / 12 = 0,4575%. Formula za anuitet je:

```
rata = 16.240 × k × (1 + k)^60 / ((1 + k)^60 − 1),   k = 0,004575
rata = 310,13 €
```

### Korak 3: izaberite portfolio

Kliknite na **Pokrenite simulaciju**. Softver pita gde ulažete novac koji ne date za auto. Izaberite **Uravnotežen**: očekivani prinos je 6,78%, lošija godina −0,27%, a bolja 13,83%.

Na dugmetu piše „Aktivirajte i izaberite“ ako taj portfolio nije aktivan. Time menjate aktivan portfolio na demo nalogu, što kasnije možete da vratite na strani **Portfoliji**.

Oznaka „Rizičnije nego što želite“ znači da portfolio prelazi nivo rizika iz upitnika. To je upozorenje, a ne zabrana.

### Korak 4: simulacija „Kredit ili lizing“

U prozoru „Nova simulacija“ izaberite **Kredit ili lizing**, učešće 20%, rok 60 meseci i proviziju 0,5%.

**Rezultat: 63 € povoljnije od kupovine za keš.**

| Na kraju imate | Vozilo | Novac | Ukupno |
|---|---|---|---|
| Kupovina za keš | 11.388 € | 21.506 € | 32.894 € |
| Lizing | 11.388 € | 21.570 € | 32.958 € |

Zašto kupac za keš ima 21.506 € kada je sve dao za auto? Zato što on nema ratu, pa **svakog meseca ulaže tih 310 €**. To je pošteno poređenje: oba kupca iz plate izdvajaju isto.

Kako nastaje 63 €:

| Stavka | Iznos |
|---|---|
| Zarada na 16.240 € uloženih 60 meseci, posle poreza i provizije | +5.330 € |
| Kamata | −2.368 € |
| Zarada koju kupac za keš ima ulažući 310 € mesečno | −2.736 € |
| Trošak obrade | −162 € |
| **Razlika** | **oko +63 €** |

### Korak 5: ista stvar kao self-funding

Vratite se na **Promenite uslove**, izaberite isti portfolio, pa **Self-funding** i rezervu od 2 meseca.

**Rezultat: 342 € skuplje od kupovine za keš, a portfolio sam plaća sve rate samo u 41 od 100 slučajeva.**

Isti auto, ista ponuda i isti portfolio, a drugačiji ishod. Razlog je što se ovde **uloženi novac troši svakog drugog meseca**, pa sve manje novca zarađuje:

1. Od 16.240 € se 620 € (dve rate) odvaja u rezervu, a ulaže se 15.620 €.
2. Na svaka dva meseca prodaje se deo ulaganja i dopunjuje rezerva.
3. Zarada posle poreza i provizije je 2.188 €, a kamata i obrada koštaju 2.530 €. Razlika je 342 €.
4. Novac se iscrpi u 58. mesecu, pa poslednje dve rate plaćate delom iz plate, oko 90 € mesečno.

### Korak 6: pročitajte izveštaj

Odeljci idu ovim redom. Uz svaki je pitanje na koje odgovara i broj iz primera za self-funding.

| Odeljak | Na šta odgovara | U primeru |
|---|---|---|
| Koliko imate na kraju | Vozilo i novac, uz keš i uz finansiranje | 11.730 € prema 11.388 € |
| Ko plaća rate | Do kada plaća uloženi novac | do 58. meseca |
| Ako prodate vozilo ranije | Da li prodaja pokriva dug | da, od početka |
| Ako vratite dug pre roka | Koliko uštedite posle naknade | 1.647 € posle 12 meseci |
| Keš, kredit i lizing uporedo | Koji je način najbolji uz iste uslove | keš |
| Koliko vas košta sigurnost keša | Uz koji prinos finansiranje pobeđuje keš | preko 7,57% godišnje |
| Do koje zakupnine se zakup isplati | Granica za operativni lizing | 142 € mesečno |
| Šta bi bilo da promenite uslove | Drugi rok, učešće i šta popravlja plan | dodajte 24 € mesečno za 80 od 100 |
| Šta vas stvarno košta | Svi troškovi umanjeni za ono što ostaje | 15.054 € prema 14.712 € |
| Koliko donese ulaganje | Zarada, porez i provizija | 2.774 € − 586 € = 2.188 € |
| Da li možete da priuštite | Zaduženost i rizik prema profilu | 34,41%, granica je 45% |
| Rata i vaša plata kroz godine | Koliki deo plate odnosi rata | 24,8% u prvoj godini |
| Koliko ste spremni za zahtev | Ocena od A do D i saveti | B |
| Ako dođe kriza | Krize 2008. i 2020. na vašem planu | izdržava bez problema 0 od 3 |
| Koliko je rizično | Monte Carlo i stres testovi | 41 od 100 |

Obratite pažnju na tri stvari:

- **„Šta bi bilo da promenite uslove“ je najkorisniji odeljak.** Kaže šta tačno treba promeniti: 24 € mesečno, ili 1.350 € više na početku, ili kamata do 2,3%.
- **Upozorenje o ušteđevini.** Na demo profilu je 9.000 €, a poređenje polazi od toga da imate celih 20.300 €. Zato odeljak o krizi izgleda strože: rate i mesece bez prihoda računa iz stvarne ušteđevine.
- **Svi stres testovi ovde pišu „Ne podnosi“.** Osnovni plan već ne pokriva poslednje dve rate, pa ni gori scenario ne može da prođe.

### Korak 7: sačuvajte i nastavite

Kliknite na **Sačuvajte simulaciju**, pa je otvorite sa spiska **Simulacije**. Tek kod sačuvane simulacije dobijate:

- **„Šta ovo znači za vas“:** objašnjenje rečima. Dugme „Objasni jednostavnije (AI)“ troši jedno od 5 mesečnih AI objašnjenja.
- **„Preuzmite PDF“** i **„Objašnjenje (PDF)“.** I drugo dugme troši AI objašnjenje ako tekst još nije napisan.
- **„Napravite plan“:** finansijski plan sa koracima i datumima.
- **„Pratite ga“:** praćenje finansiranja koje ste stvarno uzeli.

### Vežbe

1. Ponovite self-funding sa portfoliom **Dinamičan** (10,47%). Zašto je ishod bolji, a uspeh i dalje samo oko 60 od 100? *(Veći prinos, ali i veća volatilnost.)*
2. Probajte **Kripto i obveznice**. Zašto je loš iako je bitkoin nekada mnogo rastao? *(Uzima se niži prosek za 5 i 10 godina, a volatilnost je ogromna.)*
3. Povećajte učešće na 40%. Zašto se verovatnoća uspeha skoro ne menja? *(Rata i uloženi novac se smanjuju u istoj meri.)*
4. Izaberite operativni lizing. Zašto je rata upola manja, a ishod lošiji? *(Na kraju nemate vozilo.)*

---

## 4. Vodič kroz sajt po ulogama

### 4.1 Gost (bez naloga)

| Strana | Šta da probate | Šta treba da vidite |
|---|---|---|
| `/` | Pomerajte cenu, rok i prinos | Animirani auto pokazuje kuda ide novac, za tri vrste obračuna |
| `/koji-auto` | 10.000 € ušteđevine, 250 € mesečno, 60 meseci, prinos 4% | Katalog podeljen na vozila koja možete i ona koja za sada ne možete, uz iznos koji nedostaje |
| `/kalkulator` | Ostavite 20.000 €, novo vozilo, 15.000 km, 48 meseci | 421 € mesečno i poređenje keša, kredita i dve vrste lizinga |
| `/assets` | Filteri po karoseriji, gorivu i ceni | Od gosta se traži prijava, a posle nje se vraća na istu stranu |

Ništa što gost unese se ne čuva.

### 4.2 Kupac (fizičko lice)

Bočni meni ima ove strane, a uz njih su **Vozila** i **Simulacije** u gornjoj traci:

- **Pregled** (`/dashboard`): poslednjih šest simulacija kao vozila koja birate. Za izabrano vidite razliku prema kešu i koliko vam od prihoda ostaje posle rate. Ispod su aktivan portfolio i dokumenti.
- **Moj plan** (`/dashboard/plan`): bira se sačuvana simulacija ili „Bez novog vozila“. Dobijate korake sa datumima i računicu šta bi bilo kada biste posle poslednje rate nastavili da ulažete isti iznos.
- **Moje finansiranje** (`/dashboard/finansiranje`): unesite kredit koji već otplaćujete. Probajte 10.000 € duga, 48 rata i kamatu 14%, pa isto sa kamatom od 8%. U prvom slučaju bi trebalo da vidite povoljniju ponudu, a u drugom ne, jer je naša najpovoljnija ponuda skuplja. Predlog se daje tek od 200 € uštede posle naknade i obrade.
- **Moji upiti** (`/dashboard/upiti`): upiti poslati kućama. Upit možete da povučete, i tada se vaši podaci brišu iz njega.
- **Moj profil** (`/dashboard/profile`): prihod, dugovi, ušteđevina, lozinka i uređaji na kojima ste prijavljeni. **Promenite prihod, pa pogledajte kako se menjaju ponude.**
- **Dokumenti** (`/dashboard/documents`): pošaljite PDF ili sliku. Administrator ih odobrava ili odbija.
- **Portfoliji** (`/dashboard/portfolios`): napravite svoj portfolio. Zbir procenata mora da bude 100. Ovde je i upitnik o riziku od pet pitanja.
- **Tržišni instrumenti i korelacije:** podaci od kojih se prave portfoliji.

### 4.3 Firma

Prijavite se kao `business@test.com` i ponovite primer iz dela 3, ali sa portfoliom **Dinamičan**, jer firma ima svoje portfolije. U prozoru za simulaciju popunite i dva polja kojih nema kod fizičkog lica: koliko posao donosi godišnje (probajte 15%) i koliko vozilo mesečno zaradi (probajte 600 €).

U izveštaju su novi odeljci:

- **Poreska ušteda:** kamata i obrada umanjuju porez na dobit. Prikazuje se razlika u odnosu na keš, a ne cela ušteda, jer firma i uz keš priznaje pad vrednosti vozila.
- **Ako novac uložite u svoj posao:** da li je bolje da novac ostane u firmi nego u portfoliju.
- **Ako vozilo zarađuje:** kolika zarada pokriva ratu, servise i osiguranje.

Umesto zaduženosti u procentima gleda se koliko puta zarada pokriva rate (DSCR).

### 4.4 Partner (banka ili lizing kuća)

Partnerski nalog ne može sam da se otvori. Napravite ga ovako:

1. Prijavite se kao administrator, otvorite **Partneri** i kliknite na **Nov partner**.
2. Izaberite banku ili lizing kuću i upišite svoju adresu sa dodatkom, na primer `vaseime+partner@gmail.com`.
3. Odjavite se, otvorite link iz emaila (važi tri dana) i postavite lozinku.

Zatim probajte ceo krug:

1. **Ponude:** promenite kamatu jedne ponude. Izmena odmah važi za kupce, a ostaje i zapis ko je šta promenio.
2. **Vaša strana:** dodajte logo, boju i kontakt, pa je objavite. Dobijate javnu adresu `/p/naziv` i QR kod.
3. Prijavite se kao kupac, otvorite ponudu te kuće i pošaljite upit. Pre slanja vidite tačno koji podaci odlaze.
4. Vratite se kao partner, otvorite **Upiti**, promenite stanje i izvezite spisak u CSV.
5. **Statistika:** broj otvaranja, simulacija i upita. Odeljak „Šta kupci traže“ se popunjava tek od pet različitih kupaca, da se ne bi videlo šta je radio pojedinac.

Dugme za upit se pojavljuje samo kod kuće čiji partner ima postavljenu lozinku. **Vratite staru kamatu kada završite**, da vam brojevi iz dela 3 ostanu isti.

### 4.5 Auto-salon

Otvara se na istom mestu kao partner, samo izaberete auto-salon i upišete naziv. Salon nema svoje ponude ni upite. Ima javnu stranu na kojoj bira čije ponude prikazuje, statistiku i nalog. Zamišljeno je da kupac u salonu skenira QR kod i odmah izračuna ratu.

### 4.6 Administrator

| Strana | Čemu služi | Na šta utiče |
|---|---|---|
| Pregled | Poslednjih 30 dana, dokumenti koji čekaju i trenutne kamate | Samo prikaz i prečice |
| Korisnici | Pregled i isključivanje naloga | Isključen nalog se odmah odjavljuje |
| Partneri | Nalozi kuća i salona | Pozivnice i pristup |
| Dokumenti na čekanju | Odobravanje dokumenata | Oznaka „Prihod potvrđen dokumentom“ |
| Finansijski proizvodi | Sve ponude i njihovi uslovi | Rate i podobnost |
| Referentne stope | EURIBOR i slične stope | Rate sa promenljivom kamatom |
| Pad vrednosti | Koliko vozila gube po godinama | Vrednost na kraju i rata zakupa |
| Novo vozilo | Unos u katalog | Crtež se bira po karoseriji |
| Vrste održavanja i oprema | Spiskovi za vozila | TCO i cena |
| Tržišni instrumenti i korelacije | Prinosi, volatilnost i veze | Self-funding i Monte Carlo |
| Statistika | Zbirni brojevi cele platforme | Samo prikaz |

Administrator nema simulacije ni strane kupca.

---

## 5. Kako radi ispod haube

### 5.1 Delovi sistema

```
Pregledač ── Next.js (client/, :3001) ── NestJS (server/, :3000) ── PostgreSQL
                                               ├── Groq (AI objašnjenje)
                                               ├── ECB (EURIBOR)
                                               ├── Google (prijava)
                                               └── email server
```

Klijent samo prikazuje. **Svi finansijski obračuni koji određuju rezultat su na serveru**, da isti broj piše na sajtu, u PDF-u i u AI objašnjenju.

### 5.2 Put jednog klika

Šta se dešava kada kliknete na „Pokrenite simulaciju“ za self-funding:

1. [`SimulationModal.tsx`](client/features/simulation-result/components/SimulationModal.tsx) šalje `POST /simulations/self-funding`.
2. Globalni `JwtAuthGuard` proverava ko je korisnik, a `RolesGuard` da li sme.
3. `CreateSimulationDto` proverava unos: rok, učešće, rezervu.
4. [Kontroler](server/src/modules/simulations/features/calculateWithSelfFunding/calculate-self-funding.controller.ts) proverava da li je portfolio stvarno korisnikov. Bez toga bi svako mogao da pogodi tuđ ID.
5. [Handler](server/src/modules/simulations/features/calculateWithSelfFunding/calculate-self-funding.handler.ts) učitava vozilo, ponudu i portfolio i poziva obračune iz `common/finance`.
6. Dodaju se uvidi: TCO, podobnost, kriza i Monte Carlo.
7. Klijent prikazuje [`SimulationReport.tsx`](client/features/simulation-result/components/report/SimulationReport.tsx), a poređenje i preporuke stižu posebnim zahtevima.
8. Ništa nije upisano u bazu dok korisnik ne klikne na „Sačuvajte simulaciju“.

### 5.3 Kako je kod raspoređen

Server koristi **vertical slice** arhitekturu: svaka mogućnost je svoj folder sa kontrolerom (ruta), handlerom (posao) i DTO-om (oblik zahteva). Kada tražite kako nešto radi, idite u `server/src/modules/<modul>/features/<mogućnost>`.

Na klijentu je isto: `client/features/<mogućnost>`, a rute u `client/app` samo pozivaju te strane.

### 5.4 Gde je koji obračun

Sve je u `server/src/common/finance/`. To su obične funkcije bez baze, pa se lako testiraju.

| Fajl | Šta računa |
|---|---|
| [`loan-math.ts`](server/src/common/finance/loan-math.ts) | Rata (anuitet), ugovorna kamata, zaduženost |
| [`product-installment.ts`](server/src/common/finance/product-installment.ts) | Rata za kredit i lizing, i za zakup |
| [`tco.ts`](server/src/common/finance/tco.ts) | Troškovi držanja i vrednost vozila kroz vreme |
| [`expected-return.ts`](server/src/common/finance/expected-return.ts) | Očekivani prinos instrumenta |
| [`investment-account.ts`](server/src/common/finance/investment-account.ts) | Porez i provizija na ulaganja |
| [`self-funding-path.ts`](server/src/common/finance/self-funding-path.ts) | Self-funding iz meseca u mesec |
| [`monte-carlo.ts`](server/src/common/finance/monte-carlo.ts) | Verovatnoća uspeha |
| [`stress-test.ts`](server/src/common/finance/stress-test.ts) | Loši scenariji |
| [`crisis-test.ts`](server/src/common/finance/crisis-test.ts) | Krize 2008. i 2020. |
| [`financing-comparison.ts`](server/src/common/finance/financing-comparison.ts) | Keš, kredit i lizing uporedo |
| [`recommendations.ts`](server/src/common/finance/recommendations.ts) | Šta promeniti da plan bude bolji |
| [`early-repayment.ts`](server/src/common/finance/early-repayment.ts) | Prevremena otplata |
| [`refinancing.ts`](server/src/common/finance/refinancing.ts) | Zamena postojećeg kredita |
| [`suitability.ts`](server/src/common/finance/suitability.ts) i [`readiness.ts`](server/src/common/finance/readiness.ts) | Podobnost i ocena spremnosti |
| [`tax-shield.ts`](server/src/common/finance/tax-shield.ts) i [`business-case.ts`](server/src/common/finance/business-case.ts) | Obračuni za firme |
| [`affordability.ts`](server/src/common/finance/affordability.ts) | Alat „Koji auto mogu“ |
| [`financial-plan.ts`](server/src/common/finance/financial-plan.ts) | Koraci finansijskog plana |

**Odakle početi:** `loan-math.ts`, pa `self-funding-path.ts`, pa `monte-carlo.ts`. Uz većinu fajlova stoji i `.spec.ts` sa testovima, a testovi su najbolji primeri kako se funkcija koristi.

### 5.5 Dva obračuna koja treba da znate napamet

**Vrednost vozila na kraju.** Clio pripada kategoriji „Nova vozila“: pad od 20% u prvoj godini i 12% svake sledeće. Pošto se vozilo redovno održava, pad se množi sa 0,8:

```
20.300 × (1 − 0,16) × (1 − 0,096)^4 = 11.388 €
```

**Self-funding po mesecima:**

```
uloženo = cena − učešće − rezerva
svakog meseca:       uloženo raste za mesečni prinos, a rata se plaća iz rezerve
na svaka 2 meseca:   prodaje se deo ulaganja (uz porez i proviziju) i puni rezerva
ako nema dovoljno:   razliku plaća korisnik
```

Monte Carlo radi istu ovu petlju 1.000 puta, samo prinos svakog meseca nije stalan. Izvlači se slučajno, prema prinosu, volatilnosti i korelacijama instrumenata.

### 5.6 Prijava i bezbednost

- Posle prijave pregledač dobija dva `httpOnly` cookie-ja: JWT od 15 minuta i refresh token. JavaScript ih ne može pročitati.
- Kada JWT istekne, klijent sam traži nov. Refresh token se pri svakom korišćenju menja, a ako se stari pojavi ponovo, prijava se gasi, jer je možda ukraden.
- Svaka prijava je red u bazi, pa odjava i promena lozinke važe odmah.
- Lozinke, refresh tokeni i linkovi iz emaila se u bazi čuvaju samo kao heš.
- Uloga se nikad ne prima od klijenta. Pristup tuđem resursu vraća grešku 403.

### 5.7 AI

AI **ne računa ništa**. Server napravi zaključak i gotove rečenice sa brojevima, a AI ih samo ispriča jednostavnije. Tekst se zatim proverava: ako sadrži broj koji nismo poslali, suprotan zaključak ili izostavljeno upozorenje, odbija se i prikazuje se gotov tekst. AI-ju se ne šalju ime, email, plata ni ušteđevina.

Kod je u [`simulation-facts.ts`](server/src/modules/ai/features/explanation/simulation-facts.ts) i [`explanation-text.ts`](server/src/modules/ai/features/explanation/explanation-text.ts).

### 5.8 Baza

Šema se menja samo migracijama (`server/src/database/migrations`), koje se pokreću pri startu servera. Tabele možete da gledate u pgAdmin-u na `http://localhost:5050`. Za početak pogledajte `simulations` i `simulation_results`, gde su rezultati svakog odeljka sačuvani kao JSON.

Sve rute servera možete da vidite i isprobate na `http://localhost:3000/api/docs`.

---

## 6. Pitanja koja može da postavi komisija

**Šta je ovde novo u odnosu na običan kreditni kalkulator?**
Običan kalkulator daje ratu. Ovde se poredi celo stanje na kraju, sa ulaganjem novca koji nije dat za auto, porezom, provizijom i verovatnoćom uspeha.

**Zašto kupac za keš u poređenju ulaže iznos rate?**
Da bi oba kupca iz svog džepa davala isto. Bez toga bi se zarada na ulaganju računala samo jednoj strani.

**Zašto niži od dva istorijska proseka?**
Da jedan izuzetno dobar period ne postane prognoza. Prinos iz prošlosti nije garancija, a oprezna procena manje greši na štetu korisnika.

**Koje pretpostavke ima Monte Carlo i gde greši?**
Mesečni prinosi su iz normalne raspodele, sa stalnim korelacijama. U stvarnosti su veliki padovi češći, a u krizi se sve kreće zajedno. Zato postoje i stres testovi i krize sa stvarnim kretanjima iz 2008. i 2020.

**Zašto uvek dobijam isti rezultat ako je simulacija slučajna?**
Generator slučajnih brojeva ima fiksnu početnu vrednost (seed 42). Isti unos daje isti rezultat, pa može da se proveri i ponovi.

**Zašto 1.000 ponavljanja?**
Dovoljno je da greška verovatnoće bude do oko 3 procentna poena (uz 95% pouzdanosti), a obračun ostaje brz. Server prihvata do 10.000.

**Da li je ovo finansijski savet?**
Nije. To je informativna simulacija, i to piše u aplikaciji. Podobnost upozorava, ali ne zabranjuje.

**Da li su podaci stvarni?**
EURIBOR stiže od Evropske centralne banke. Cene vozila, uslovi ponuda i prinosi su uneti u bazu i ne osvežavaju se u realnom vremenu. Ponude banaka su demo podaci, a ne njihove stvarne ponude.

**Kako znate da su obračuni tačni?**
Finansijske funkcije imaju unit testove. Neki porede dva nezavisna puta: razlika u stanju na kraju mora da bude ista kao razlika iz obračuna troškova. Rata iz dela 3 može da se proveri i ručno.

**Zašto AI ne računa?**
Jezički modeli greše u brojevima. Na probi su pogrešno protumačili i ko je u prednosti, pa zaključak uvek određuje server.

**Kako štitite podatke?**
Prikuplja se samo ono što obračun koristi, pa se JMBG ne traži. Upit kući ide samo uz saglasnost i prikaz tačnog sadržaja, a povlačenje briše podatke. Statistika čuva samo zbirove.

**Šta su glavna ograničenja?**
Pragovi za zaduženost i ocene nisu potvrđeni kod banaka, a poreska pravila nije proverio savetnik. Nema provere u kreditnom birou. Ceo spisak je u [`README.md`](README.md#ograničenja-modela-za-diskusiju).

**Šta biste dalje radili?**
Proveru modela na stvarnim istorijskim periodima, stvarne ponude partnera, raspodelu prinosa sa češćim velikim padovima i probu sa pravim korisnicima.

---

## 7. Kada nešto ne radi

| Šta vidite | Šta da uradite |
|---|---|
| Sajt se ne otvara | U folderu `client` pokrenite `npm run dev` |
| Sajt radi, ali nema podataka | `docker ps` treba da pokaže `leasewise-backend` i `leasewise-db`. Posle pokretanja server se diže oko minut i po |
| Izmena koda na serveru se ne vidi | `docker restart leasewise-backend` |
| Nova strana daje 404 | Sačuvajte ponovo njen `page.tsx`, ili ponovo pokrenite `npm run dev` |
| Prijava je odbijena zbog previše pokušaja | Sačekajte minut, dozvoljeno je pet pokušaja u minuti |
| AI objašnjenje nije dostupno | Potrošen je mesečni broj ili dnevni limit Groq-a. Gotov tekst sa istim brojevima radi uvek |
| Nema dugmeta za upit | Ta kuća nema partnera sa postavljenom lozinkom |
| Dokument daje 404 | Početni demo dokumenti nemaju stvaran fajl. Pošaljite svoj |
| Brojevi se ne slažu sa delom 3 | Proverite portfolio, učešće, rok, rezervu i da li je neko menjao ponudu ili profil |

## Plan učenja za pet dana

1. **Dan 1:** delovi 1 i 2, pa javne strane bez prijave.
2. **Dan 2:** ceo primer iz dela 3 i sve četiri vežbe.
3. **Dan 3:** ostale strane kupca, zatim firma.
4. **Dan 4:** administrator, partner i salon, uz ceo krug jednog upita.
5. **Dan 5:** deo 5 uz otvoren kod, pa odgovorite naglas na pitanja iz dela 6 bez gledanja.
