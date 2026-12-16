# BINARE / BINARY — audyt techniczny i plan wdrożenia

**Data audytu:** 16 grudnia 2026  
**Zakres:** publiczne repozytorium `patrykbadzsoba-cyber/BINARY`, gałąź `main`  
**Commit bazowy:** `f8590b91a3f5b6ca46f60ec90033f8b6f6089126`  
**Status:** audyt statyczny kodu i konfiguracji GitHub; bez dostępu do konta Cloudflare, sekretów ani działającego środowiska produkcyjnego.

## 1. Podsumowanie wykonawcze

Repozytorium zawiera rozbudowany kod i dokumentację NEURO LEAGUE OPEN oraz fundamenty BINARE. To nie jest jeszcze gotowa, bezpieczna platforma produkcyjna dla wielu klientów.

W repozytorium znaleziono 92 pliki śledzone w drzewie Git, w tym frontend statyczny, Cloudflare Worker, Durable Object, pulpit współpracy, dokumentację BINARE, workflow GitHub Actions oraz zasoby multimedialne.

**Najważniejszy wniosek:** należy zachować istniejący kod jako bazę, ale przed podłączeniem realnego klienta trzeba najpierw zabezpieczyć dostęp, rozdzielić klientów, ujednolicić orkiestrację agentów i przejść testy end-to-end.

## 2. Potwierdzone elementy kodu

| Obszar | Co znaleziono | Ocena |
|---|---|---|
| Frontend NEURO LEAGUE OPEN | Statyczny portal, wielojęzyczne skrypty, podstrony | Prototyp/strona statyczna |
| Shared Workspace | Trzy widoki: wspólny, ChatGPT, Meta; lista zadań i obecność | Kod istnieje; wymaga testów |
| Cloudflare Worker | Routing API, wywołania modeli, endpoint Exa, sieć węzłów | Kod istnieje; wdrożenie niepotwierdzone |
| Durable Objects | Trwałe przechowywanie wiadomości, zadań, obecności i zdarzeń | Kod istnieje; wymaga przeglądu izolacji i autoryzacji |
| BINARE Coordinator | `POST /api/binare/coordinate`: OpenAI → Meta → OpenAI | Kod istnieje; pulpit nie używa go jako głównego przepływu |
| BINARE AI HUB | Specyfikacja adapterów, zadań, zgód i audytu | Dokumentacja, nie pełna implementacja |
| Integracja Etsy | Brak potwierdzonego kompletnego adaptera Etsy | Do zaprojektowania i wdrożenia |

## 3. Krytyczne luki i ryzyka

### P0 — przed użyciem przez klienta

1. **Brak uwierzytelniania i autoryzacji workspace.** Identyfikator pokoju jest sekretnym linkiem typu bearer. Każda osoba posiadająca link może czytać i zapisywać wiadomości, zadania oraz obecność.
2. **Brak izolacji tenantów.** Nie ma kompletnego modelu kont, organizacji, członkostw i ról klienta.
3. **Endpointy kosztowe bez warstwy tożsamości i limitów per użytkownik.** Ograniczenie CORS nie zastępuje autoryzacji; żądania serwer-serwer mogą ominąć ograniczenia przeglądarki.
4. **Endpoint koordynacji BINARE nie jest jeszcze spięty z pulpitem.** Pulpit korzysta z osobnych ścieżek ChatGPT/Meta i `/api/trio`, a nie z `/api/binare/coordinate`.
5. **Brak potwierdzonego wdrożenia i testów dostawców.** Kod nie dowodzi, że sekrety, API i Cloudflare działają w środowisku użytkowym.

### P1 — przed pilotażem komercyjnym

- Wprowadzić katalog agentów z jawnymi kompetencjami i uprawnieniami.
- Dodać trwały rejestr zadań, statusów, retry, timeoutów i kosztów.
- Dodać kolejkę zatwierdzeń człowieka dla publikacji, wiadomości, płatności i zmian w Etsy.
- Dodać idempotency keys, limity i ochronę przed nadużyciami.
- Dodać testy izolacji tenantów, cofania zgód, retencji i eksportu danych.
- Dodać testy kontraktów API oraz testy end-to-end na dwóch odrębnych kontach/urządzeniach.
- Zdefiniować procedury RODO, role administratora/podmiotu przetwarzającego, retencję i umowy z dostawcami.

## 4. Stan CI/CD i wdrożenia — potwierdzony w GitHub Actions

W chwili audytu workflow uruchomione po pierwszym commicie nie zakończyły wdrożenia:

- **Deploy Worker** — run `49775189235` zakończony błędem: brak sekretu GitHub `CLOUDFLARE_API_TOKEN`; `CLOUDFLARE_ACCOUNT_ID` również nie był ustawiony. Krok deploy został pominięty.
- **Deploy Pages** — run `49775189183` zakończony błędem: GitHub Pages nie było skonfigurowane/włączone; `actions/configure-pages` nie znalazł witryny Pages.
- Gałąź `main` nie była chroniona regułą branch protection.
- Istniała jedna gałąź `main` i jeden commit bazowy. Nie znaleziono uruchomionego, udanego wdrożenia aplikacji.

**Wniosek:** nie należy podawać linku do BINARY jako działającej aplikacji produkcyjnej ani zakładać, że Worker jest wdrożony.

## 5. Docelowa architektura BINARE

```text
Pracownik / Klient
       |
Uwierzytelnienie + organizacja + role
       |
Workspace klienta (tenant isolation)
       |
BINARE API / Communication Core
       |
Task Orchestrator + kolejka + audit log
       |
Agent Registry + Permission Policy
       |
  +----+----------+-----------+-----------+
  |               |           |           |
Research       Etsy Ops    Customer    QA/Security
Agent          Agent       Support     Agent
  |               |           |           |
  +---------------+-----------+-----------+
       |
Wyniki / propozycje działań
       |
Zatwierdzenie przez człowieka
       |
Autoryzowane API / konektory zewnętrzne
```

Każdy agent działa w imieniu konkretnego użytkownika lub organizacji, z ograniczonym zakresem dostępu. Agent nie otrzymuje automatycznie dostępu do prywatnych sesji aplikacji konsumenckich. Integracje muszą korzystać z oficjalnych API lub autoryzowanych konektorów.

## 6. Kolejność realizacji

### Etap A — stabilizacja istniejącej bazy

1. Ustalić poprawny adres środowiska Cloudflare i dodać sekrety wdrożeniowe w ustawieniach GitHub Actions.
2. Włączyć GitHub Pages i skonfigurować źródło GitHub Actions albo wybrać jeden inny, jawny hosting.
3. Dodać testy statyczne, testy endpointów i walidację konfiguracji.
4. Uporządkować konfigurację środowisk: development, staging, production.
5. Zablokować publiczne użycie workspace bez uwierzytelnienia.

### Etap B — BINARE Core

1. Wprowadzić uwierzytelnianie i organizacje/tenantów.
2. Wprowadzić role: owner, admin, manager, employee, reviewer.
3. Dodać agent registry i adaptery dostawców.
4. Przenieść koordynację do wspólnego kontraktu zadania.
5. Dodać statusy, kolejkę, audyt, limity i zatwierdzenia.
6. Zintegrować pulpit z centralnym orchestrator-em.

### Etap C — pilot Etsy dla jednego sprzedawcy

1. Ustalić zakres konta Etsy i uzyskać autoryzację właściciela.
2. Zbudować tryb tylko do odczytu: pobieranie ofert, stanów, zamówień i metryk dostępnych przez oficjalne API.
3. Zbudować generator ofert z fotografii: ekstrakcja cech, tytuł, opis, kategorie, tagi i propozycja ceny.
4. Dodać kolejkę szkiców i zatwierdzanie każdej publikacji/zmiany przez sprzedawcę.
5. Dodać obsługę zamówień i wiadomości wyłącznie w zakresie autoryzowanym przez Etsy.
6. Przeprowadzić testy na danych demonstracyjnych, następnie na ograniczonym koncie pilotażowym.

### Etap D — agenci pracowników

1. Każdy pracownik otrzymuje prywatny workspace i agenta.
2. Agent ma tylko uprawnienia niezbędne do swojej roli.
3. Manager widzi statusy i zatwierdza określone operacje, ale nie otrzymuje automatycznie prywatnych danych poza zakresem roli.
4. Firma widzi wspólne KPI i zadania, a dane osobiste są dostępne zgodnie z polityką i uprawnieniami.

## 7. Bramy bezpieczeństwa

Nie uruchamiać pilotażu z realnymi danymi, dopóki nie przejdą testy:

- próby odczytu workspace innego klienta;
- próby zapisu do workspace innego klienta;
- cofnięcie tokenu i zgody;
- próba wykonania akcji bez zatwierdzenia;
- limit kosztu i liczby żądań;
- awaria jednego dostawcy AI;
- powtórzenie żądania i idempotencja;
- usuwanie/eksport danych;
- wyciek sekretów do frontend bundle, logów lub odpowiedzi API.

## 8. Granice tego audytu

To jest audyt statyczny publicznego kodu, metadanych GitHub i logów Actions. Nie obejmuje:
- ustawień konta Cloudflare ani wartości sekretów;
- działających usług i testów sieciowych w środowisku produkcyjnym;
- prywatnych danych Etsy ani zgód właściciela konta;
- pełnego audytu prawnego, RODO lub testu penetracyjnego.

## 9. Decyzja techniczna

**Nie przepisywać repozytorium od zera.** Zachować portal i istniejące moduły, natomiast warstwę BINARE rozwijać etapowo: najpierw bezpieczeństwo i tenant isolation, potem centralny orchestrator, a następnie pilot Etsy. Wszystkie operacje o skutkach zewnętrznych pozostają w trybie zatwierdzanym przez człowieka.

**BINARE — Different agents. One controlled workflow.**
