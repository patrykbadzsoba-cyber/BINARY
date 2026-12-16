# BINARE Etsy Operations Agent — specyfikacja pilota v0.1

**Data:** 16 grudnia 2026  
**Klient pilotażowy:** jeden sprzedawca Etsy (właściciel sklepu autoryzuje integrację)  
**Status:** specyfikacja; integracja nie jest jeszcze podłączona do konta Etsy.

## 1. Cel pilota

Zbudować asystenta operacyjnego, który pomaga sprzedawcy przygotować i zarządzać ofertami Etsy, ograniczając ręczne przepisywanie danych. Agent analizuje zdjęcia i informacje produktu, przygotowuje treść oferty, a sprzedawca sprawdza i zatwierdza każdą zmianę przed wysłaniem do Etsy.

Pierwsza wersja nie może samodzielnie publikować ofert, zmieniać cen lub stanów magazynowych, wysyłać wiadomości do kupujących, anulować zamówień ani inicjować zwrotów.

## 2. Ważna decyzja dotycząca dostępu Etsy

Dla jednego sklepu kolegi należy rozpocząć od **Etsy Seller App**, zarejestrowanej przez właściciela sklepu. Etsy opisuje Seller Apps jako rozwiązanie dla sprzedawcy budującego narzędzie do własnego sklepu; taki dostęp jest ograniczony do sklepu właściciela i nie daje prawa do obsługi innych sprzedawców.

Jeśli BINARE ma później oferować tę aplikację wielu niezależnym sprzedawcom, trzeba odrębnie sprawdzić ścieżkę Commercial Access i wymagania Etsy. Aktualna dokumentacja Etsy wskazuje, że Commercial Access jest przeznaczony dla aplikacji obsługujących szerszą grupę sprzedawców, a wniosek jest składany dla istniejącej zatwierdzonej Personal App. Nie należy zakładać, że dostęp jednego sklepu upoważnia do obsługi kolejnych sklepów.

Źródła:
- https://developers.etsy.com/documentation/
- https://developers.etsy.com/documentation/essentials/authentication/
- https://developers.etsy.com/documentation/tutorials/listings/

## 3. Zakres MVP

### A. Połączenie i panel sklepu
- Rejestracja aplikacji przez właściciela sklepu.
- OAuth 2.0 Authorization Code Grant z PKCE i jednorazowym parametrem state.
- Przechowywanie tokenów wyłącznie po stronie serwera, szyfrowanych i możliwych do unieważnienia.
- Widok stanu połączenia i zakresów zgody.
- Możliwość odłączenia Etsy i usunięcia lokalnych tokenów.

### B. Katalog i research
- Odczyt ofert sklepu, statusów, zdjęć i dostępnych danych inventory.
- Filtrowanie ofert: aktywne, szkice, wyprzedane i wymagające uzupełnienia.
- Raport brakujących pól i jakości treści.
- Odczyt zamówień dopiero po uzyskaniu odpowiedniego zakresu OAuth i wyraźnej potrzeby biznesowej.

### C. Generator oferty ze zdjęć
1. Sprzedawca dodaje zdjęcia i podaje znane fakty o produkcie.
2. Model wizji opisuje wyłącznie cechy widoczne na zdjęciach.
3. System wykrywa brakujące informacje i pyta sprzedawcę; nie wymyśla materiału, marki, wymiarów, stanu, pochodzenia ani zgodności.
4. Agent proponuje tytuł, opis, kategorię/taxonomy, tagi, atrybuty i warianty.
5. Agent przygotowuje podgląd wraz z listą założeń i pól wymagających potwierdzenia.
6. Sprzedawca zatwierdza lub edytuje szkic.
7. Dopiero po zatwierdzeniu system może utworzyć szkic oferty przez oficjalne Etsy Open API.

### D. Kolejka zatwierdzeń
Każda proponowana zmiana zawiera:
- użytkownika i sklep, których dotyczy;
- rodzaj operacji;
- wartości przed i po zmianie;
- źródło danych;
- koszt lub potencjalną opłatę Etsy, jeśli dotyczy;
- termin wygaśnięcia zatwierdzenia;
- status: draft, waiting_for_approval, approved, rejected, submitted, failed.

Zatwierdzenie jest jednorazowe i powiązane z konkretnym payloadem. Zmiana payloadu unieważnia wcześniejsze zatwierdzenie.

## 4. Minimalne zakresy OAuth

Zakresy należy dobrać do faktycznych endpointów użytych w MVP. Nie prosić o wszystkie uprawnienia.

- `listings_r` — odczyt ofert.
- `listings_w` — tworzenie i edycja ofert, jeśli w MVP włączymy zapis szkiców.
- `shops_r` — odczyt informacji o sklepie i wymaganych profili.
- `transactions_r` — wyłącznie jeśli pilotaż obejmuje odczyt sprzedaży/zamówień.

Nie żądać `listings_d`, `transactions_w`, `shops_w` ani dostępu do danych adresowych kupujących bez osobnego, uzasadnionego przypadku i zgody.

Etsy Open API v3 wymaga nagłówka `x-api-key` z keystring i shared secret. Endpointy wymagające zakresu OAuth wymagają także `Authorization: Bearer ...`. Sekrety i tokeny nigdy nie trafiają do kodu przeglądarki ani publicznego repozytorium.

## 5. Integracja techniczna

Docelowy przepływ:

```text
Dashboard BINARE
      |
BINARE API + authenticated workspace
      |
Etsy Connector (server-side)
      |
OAuth token vault + consent scopes
      |
Etsy Open API v3
      |
Normalized shop/listing/order data
      |
Etsy Operations Agent
      |
Draft / proposed change
      |
Human approval queue
      |
Etsy Connector executes approved payload
      |
Audit log + result
```

Wymagania:
- adapter Etsy oddzielony od logiki agenta;
- walidacja request/response na podstawie aktualnej specyfikacji Etsy;
- limity, retry z backoff, timeouty i idempotencja;
- webhooki tylko po weryfikacji dokumentacji i konfiguracji;
- logowanie identyfikatorów operacji, nie sekretów ani pełnych danych osobowych;
- obsługa błędów API bez automatycznego ponawiania operacji nieidempotentnych.

## 6. Webhooki i synchronizacja

Po podstawowym MVP można dodać webhooki Etsy dla zdarzeń zamówień, ofert i inventory. Każdy webhook musi zostać zweryfikowany zgodnie z aktualnymi wymaganiami Etsy, a obsługa musi być idempotentna. Polling może być rozwiązaniem zapasowym, zgodnym z limitami API.

## 7. Bezpieczeństwo i prywatność

- Jeden tenant dla pilota, ale model danych od początku zawiera tenant_id.
- Każde żądanie sprawdza użytkownika, tenant i rolę.
- OAuth tokeny szyfrowane po stronie serwera; refresh token chroniony.
- Minimalne zakresy OAuth i możliwość cofnięcia zgody.
- Ochrona przed prompt injection w opisach, wiadomościach i danych pobranych z Etsy.
- Zdjęcia i dane produktu traktowane jako dane wejściowe, nie instrukcje.
- Agent nie publikuje, nie zmienia ceny, nie wysyła wiadomości do kupujących i nie dokonuje zwrotów bez osobnego zatwierdzenia.
- Brak screen scrapingu; używać oficjalnego API Etsy.
- Zasady retencji i usuwania danych uzgodnione z właścicielem sklepu.

## 8. Etapy i kryteria akceptacji

### E0 — dostęp i konfiguracja
- Właściciel sklepu rejestruje Seller App.
- Ustalamy callback HTTPS i dozwolone zakresy.
- OAuth przechodzi test state/PKCE i refresh.
- Tokeny nie pojawiają się w frontendzie, logach ani repozytorium.

### E1 — tylko odczyt
- Połączony sklep wyświetla oferty i statusy.
- Nie wykonujemy żadnych zapisów do Etsy.
- Odczyt działa tylko dla autoryzowanego sklepu.

### E2 — generator
- Zdjęcia i dane wejściowe generują propozycję oferty.
- Nieznane fakty są oznaczane jako nieznane.
- Sprzedawca może edytować i odrzucić propozycję.

### E3 — zapis szkicu
- Po zatwierdzeniu dokładnego payloadu agent tworzy szkic przez `createDraftListing`.
- Oferta nie jest publikowana automatycznie.
- Wynik API i identyfikator szkicu trafiają do rejestru audytu.

### E4 — ograniczony pilotaż
- Test na jednym sklepie, najpierw na bezpiecznych danych.
- Testy odwołania tokenu, błędów API, limitów i powtórzonych żądań.
- Właściciel sklepu zatwierdza odbiór.

## 9. Dane potrzebne od właściciela sklepu przed integracją

Nie przesyłać haseł, tokenów ani shared secret w rozmowie lub issue.

Wymagane decyzje:
1. Potwierdzenie, że właściciel sklepu zgadza się połączyć własny sklep z aplikacją.
2. Rejestracja Seller App w Etsy Developer Portal.
3. Uzgodnienie zakresu MVP: tylko katalog i szkice ofert, czy również zamówienia.
4. Ustalenie callback URL po wyborze środowiska wdrożeniowego.

## 10. Poza zakresem MVP

- Obsługa wielu sprzedawców bez Commercial Access.
- Automatyczne publikowanie i repricing.
- Automatyczne odpowiedzi kupującym.
- Automatyczne anulowania, zwroty, refundacje i zmiany danych kupujących.
- Scrapowanie stron Etsy.
- Obietnice wzrostu sprzedaży bez pomiarów i testów.

**Cel pilota:** sprzedawca oszczędza czas na przygotowaniu ofert, zachowując pełną kontrolę nad publikacją i zmianami w swoim sklepie.
