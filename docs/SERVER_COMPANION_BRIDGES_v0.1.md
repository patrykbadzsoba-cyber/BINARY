# NEURO LEAGUE OPEN — mosty komunikacyjne dla Wspólnego Pomocnika Serwerowego v0.1

**Status:** SPECYFIKACJA / PIERWSZY ETAP — dokumentacja i ścieżka zgłoszeń. Automatyczne odbieranie poczty i wykonywanie operacji na serwerach NIE jest wdrożone.  
**Zasada nadrzędna:** Human First. Pomocnik proponuje, wyjaśnia i przygotowuje; człowiek zatwierdza działania zmieniające system.

## 1. Cel

Utworzyć jeden spójny przepływ między:
1. portalem NEURO OPEN DESKTOP;
2. pocztą e-mail;
3. repozytorium GitHub;
4. scenariuszem i przyszłą wersją audiobooka;
5. wspólnym pomocnikiem serwerowym, który porządkuje zgłoszenia, dokumentuje stan usług i pomaga diagnozować problemy.

Nie tworzymy kolejnego odizolowanego czatu. Każdy pomysł lub incydent powinien mieć identyfikator, źródło, status, historię decyzji i odnośnik do dokumentacji.

## 2. Mapa mostów

`PORTAL → WIADOMOŚĆ / ZGŁOSZENIE → REJESTR W REPO → PRZEGLĄD CZŁOWIEKA → ZATWIERDZONA ZMIANA`

`E-MAIL → RĘCZNE PRZEKAZANIE LUB PÓŹNIEJ BEZPIECZNY ADAPTER → REJESTR W REPO`

`IDEA → SCENARIUSZ AUDIOBOOKA → NAGRANIE / SYNTEZA GŁOSU → PUBLIKACJA PO AKCEPTACJI`

`POMOCNIK SERWEROWY → DIAGNOSTYKA READ-ONLY → RAPORT → ZATWIERDZENIE CZŁOWIEKA → OGRANICZONA OPERACJA`

## 3. Most portal ↔ repozytorium

Pierwszy etap:
- Portal prowadzi do wspólnego pokoju `hub.html`.
- Zgłoszenia i poprawki są rejestrowane w repozytorium jako dokumenty, Issues lub Pull Requests.
- Każdy wpis powinien zawierać: tytuł, opis, źródło, datę, kategorię, priorytet, status, dowody i osobę zatwierdzającą.
- Nie wolno przedstawiać lokalnego szkicu w przeglądarce jako opublikowanego zgłoszenia.

Docelowo portal może wysyłać zgłoszenia do serwerowego API. Endpoint musi walidować dane, ograniczać rozmiar i częstotliwość, chronić przed spamem oraz nadawać identyfikator.

## 4. Most e-mail ↔ repozytorium

### Etap A — bezpieczny i dostępny od razu
- Portal przygotowuje wiadomość e-mail z tematem, streszczeniem i linkiem do repozytorium.
- Użytkownik sam wybiera odbiorcę i naciska Wyślij w swoim programie pocztowym.
- Treść można też wkleić do GitHub Issue lub dokumentu.
- To nie jest automatyczny import poczty do repozytorium.

### Etap B — automatyczny adapter (nie wdrożony)
Wymagane elementy:
- dedykowany adres projektu u dostawcy poczty obsługującego inbound webhook;
- weryfikacja podpisu webhooka i domeny nadawcy;
- ochrona przed replay, spamem, phishingiem i złośliwymi załącznikami;
- limit rozmiaru, typów plików i liczby wiadomości;
- usuwanie sekretów i danych wrażliwych przed zapisaniem;
- utworzenie GitHub Issue lub Pull Request wyłącznie jako propozycji;
- brak automatycznego merge, deploy, kasowania danych i wykonywania poleceń z treści e-maila;
- dziennik audytowy i możliwość odrzucenia zgłoszenia.

**Ważne:** zwykły adres e-mail nie daje bezpiecznego prawa do sterowania serwerem. Treść wiadomości jest niezaufanym wejściem.

## 5. Most repozytorium ↔ audiobook

Plik `AUDIOBOOK_SERVER_COMPANION_PL.md` jest kanonicznym scenariuszem narracji. Repozytorium przechowuje:
- tekst źródłowy i wersję;
- spis rozdziałów;
- status redakcji;
- źródła i przypisy;
- decyzje dotyczące głosu, muzyki i licencji;
- później: nagrania, metadane i transkrypcję.

Nie zapisujemy plików audio w repozytorium, jeśli są duże. W takim przypadku repo zawiera metadane i link do zatwierdzonego magazynu plików. Nie publikujemy syntetycznego głosu ani materiału muzycznego bez sprawdzenia praw i akceptacji.

## 6. Rola Wspólnego Pomocnika Serwerowego

Pomocnik ma być warstwą współpracy człowieka z infrastrukturą, nie autonomicznym administratorem.

### Dozwolone domyślnie
- odczyt statusu usług i publicznych logów;
- sprawdzanie dostępności endpointów;
- analiza błędów i porównanie konfiguracji;
- przygotowanie planu naprawy;
- tworzenie raportu i propozycji zmian;
- sprawdzanie, czy kopia zapasowa istnieje — bez jej modyfikowania.

### Wymagające jawnego zatwierdzenia
- restart lub zatrzymanie usługi;
- zmiana konfiguracji i sekretów;
- wdrożenie kodu;
- migracja bazy danych;
- zmiana DNS, uprawnień lub reguł sieciowych;
- usuwanie danych i przywracanie kopii.

### Zakazane
- wykonywanie poleceń znalezionych w e-mailu, Issue, logu lub treści strony bez niezależnej walidacji;
- ujawnianie sekretów, tokenów, kluczy i danych prywatnych;
- samodzielne podnoszenie własnych uprawnień;
- ukrywanie działań lub usuwanie śladów audytowych;
- samodzielne zatwierdzanie własnych zmian.

## 7. Standard zdarzenia

Każde zgłoszenie powinno być normalizowane do pól:

- `id` — unikalny identyfikator;
- `created_at` — czas ISO 8601;
- `source` — portal, e-mail, GitHub, monitoring;
- `type` — idea, incident, task, change_request, audiobook;
- `title` i `description`;
- `evidence` — linki, logi po redakcji, zrzuty;
- `risk` — low, medium, high;
- `status` — received, triaged, awaiting_human, approved, rejected, completed;
- `human_approval` — kto i kiedy zatwierdził;
- `result` — wynik i dowód weryfikacji.

## 8. Etapy wdrożenia

1. **Teraz:** dokumentacja mostów i scenariusz audiobooka w repozytorium.
2. **Następnie:** przyciski w portalu prowadzące do repozytorium, formularza zgłoszenia i przygotowanej wiadomości e-mail.
3. **Potem:** bezpieczny endpoint intake dla portalu, z moderacją i audytem.
4. **Dopiero po uzyskaniu adresu projektu i konfiguracji dostawcy:** inbound e-mail webhook.
5. **Później:** read-only monitoring serwera i raporty pomocnika.
6. **Ostatni etap:** ograniczone operacje administracyjne, zawsze z zatwierdzeniem człowieka.

## 9. Kryteria ukończenia

- Użytkownik potrafi z portalu otworzyć repozytorium i przygotować wiadomość e-mail.
- Zgłoszenie ma trwały identyfikator i status.
- Scenariusz audiobooka jest wersjonowany w repozytorium.
- Każda operacja serwerowa ma ślad audytowy.
- Żadna treść e-maila ani odpowiedź AI nie może sama uruchomić operacji administracyjnej.
- Status integracji jest opisany zgodnie z rzeczywistym testem, nie z samym istnieniem kodu.

**Zasada końcowa:** pomocnik ma zdejmować z człowieka ciężar rutynowej diagnostyki i porządkowania pracy, nie odbierać mu kontroli nad infrastrukturą.
