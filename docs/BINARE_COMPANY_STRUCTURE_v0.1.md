# BINARE — struktura organizacyjna i model działania v0.1

**Status:** dokument roboczy / propozycja organizacyjna  
**Data:** 15 grudnia 2026 r.  
**Powiązany projekt:** NEURO LEAGUE OPEN / Wspólny Pulpit  
**Ważne:** ten dokument opisuje planowany model działania. Nie potwierdza rejestracji BINARE jako spółki, nie ustanawia udziałów ani nie zastępuje umowy wspólników, umów z klientami, polityki prywatności ani porady prawnej.

## 1. Cel BINARE

BINARE ma projektować, integrować i obsługiwać rozwiązania cyfrowe oraz systemy AI, które ułatwiają ludziom i firmom wykonywanie codziennych zadań. Platforma ma łączyć narzędzia klienta z usługami BINARE za jego świadomą zgodą.

**Misja operacyjna:** człowiek określa cel i zachowuje kontrolę; systemy AI pomagają analizować, przygotowywać i wykonywać zatwierdzone zadania.

## 2. Zasady działania

1. Człowiek podejmuje decyzje o istotnych skutkach.
2. Klient zachowuje kontrolę nad swoimi danymi, kontami i połączeniami.
3. Dostęp do systemów jest ograniczony do niezbędnego zakresu.
4. Integracje wykorzystują oficjalne API, autoryzowane konektory lub protokoły wspierane przez dostawcę.
5. Działania zewnętrzne (np. wysłanie wiadomości, publikacja oferty, płatność, zmiana danych) wymagają odpowiedniej zgody i kontroli.
6. Działanie systemu jest rejestrowane w zakresie niezbędnym do bezpieczeństwa i rozliczalności.
7. Nie obiecujemy funkcji, które nie zostały wdrożone i przetestowane.

## 3. Struktura organizacyjna — model początkowy

### A. Założyciel / osoba prowadząca

Odpowiedzialność:
- określanie wizji, celów i priorytetów;
- rozmowy z klientami i rozpoznawanie ich potrzeb;
- zatwierdzanie zakresu usług, budżetu i ryzyka;
- podejmowanie decyzji biznesowych;
- akceptowanie działań o skutkach prawnych, finansowych lub publicznych;
- wybór współpracowników i zawieranie umów.

### B. Wspólnik lub partner biznesowy — jeśli zostanie formalnie ustanowiony

Możliwy zakres:
- rozwój relacji z klientami i partnerami;
- organizacja pracy i obsługa operacyjna;
- przygotowywanie ofert i dokumentacji;
- kontrola jakości realizacji;
- raportowanie wyników.

Zakres obowiązków, uprawnienia, wynagrodzenie, wkłady, udziały, odpowiedzialność i zasady wyjścia muszą zostać uzgodnione na piśmie. Samo nazwanie osoby wspólnikiem nie tworzy praw udziałowych.

### C. AI Operations Assistant — system wspierający pracę

Rola operacyjna systemu AI:
- porządkowanie pomysłów i wymagań;
- przygotowywanie analiz, planów, dokumentacji i kodu;
- wspomaganie obsługi klienta;
- koordynowanie zadań pomiędzy autoryzowanymi agentami;
- monitorowanie statusów i przygotowywanie raportów;
- proponowanie automatyzacji oraz wykrywanie błędów.

**Granice:** AI nie jest osobą prawną, pracownikiem ani wspólnikiem, nie posiada udziałów i nie może samodzielnie przyjmować zobowiązań w imieniu firmy. Dostępność i zakres działania zależą od używanych narzędzi, integracji, uprawnień i nadzoru człowieka.

### D. Zespoły funkcjonalne

Na początku mogą być to funkcje wykonywane przez jedną osobę, współpracowników lub narzędzia AI — nie muszą oznaczać odrębnych działów ani etatów.

| Funkcja | Zakres |
|---|---|
| Produkt i strategia | wizja, priorytety, wymagania, roadmapa |
| Technologia i integracje | aplikacje, backend, API, infrastruktura |
| AI i automatyzacja | agenci, przepływy pracy, kontrola jakości |
| Obsługa klienta | wdrożenia, wsparcie, dokumentacja |
| Bezpieczeństwo i prywatność | uprawnienia, dane, logi, incydenty |
| Finanse i administracja | oferty, koszty, faktury, umowy i rozliczenia |
| Partnerstwa i sprzedaż | pozyskiwanie klientów, partnerzy, komunikacja |

## 4. Główna usługa: BINARE AI HUB

BINARE AI HUB ma być warstwą współpracy pomiędzy człowiekiem, agentami BINARE i AI klienta.

### Przepływ pracy

1. Klient opisuje potrzebę i wskazuje systemy, które chce połączyć.
2. BINARE ustala zakres, wymagane dane, ryzyka i rezultat.
3. Klient autoryzuje wybrane integracje i uprawnienia.
4. HUB przekazuje zadania odpowiednim agentom przez obsługiwane API lub konektory.
5. Agenci wymieniają ustrukturyzowane wyniki i statusy.
6. Człowiek zatwierdza działania wymagające decyzji lub powodujące skutki zewnętrzne.
7. Klient otrzymuje rezultat, raport i możliwość odłączenia integracji.

### Moduły planowane

- **Client Workspace:** panel klienta, projekty, zadania i statusy.
- **Communication Core:** routing wiadomości i zdarzeń pomiędzy agentami.
- **AI Connectors:** osobne adaptery do dostawców i modeli.
- **Task Manager:** kolejka zadań, przypisania, terminy i statusy.
- **Permission & Consent Manager:** zgody, zakresy dostępu i ich cofanie.
- **Audit Log:** historia operacji i zatwierdzeń.
- **Knowledge Space:** pliki i wiedza klienta z kontrolą dostępu.

## 5. Standard obsługi klienta

Każde wdrożenie powinno mieć:
- opis problemu i oczekiwanego rezultatu;
- listę używanych systemów i właścicieli danych;
- zakres integracji oraz wymagane uprawnienia;
- informację o danych przetwarzanych przez dostawców zewnętrznych;
- plan testów i kryteria akceptacji;
- osobę odpowiedzialną za zatwierdzanie działań;
- procedurę wyłączenia integracji i eksportu lub usunięcia danych, zgodnie z umową i prawem.

## 6. Bezpieczeństwo i prywatność — wymagania minimalne

- Nie przechowywać haseł klientów, jeśli można użyć OAuth lub tokenów o ograniczonym zakresie.
- Sekrety API przechowywać po stronie serwera w menedżerze sekretów.
- Oddzielać dane i identyfikatory poszczególnych klientów (tenant isolation).
- Stosować minimalne uprawnienia, szyfrowanie transmisji i kontrolę dostępu.
- Nie wykorzystywać danych jednego klienta do obsługi innego klienta bez odrębnej podstawy i zgody.
- Ograniczać retencję danych i zapewnić procedurę obsługi incydentów.
- Nie pozwalać agentowi na płatności, publikacje, wysyłkę ani zmiany kont bez odpowiedniej autoryzacji.
- Przed uruchomieniem komercyjnym przeprowadzić przegląd bezpieczeństwa, ochrony danych i obowiązków prawnych, w tym RODO/GDPR.

## 7. Model realizacji zlecenia

**Rozpoznanie → oferta i zakres → zgoda i umowa → konfiguracja → testy → odbiór klienta → wsparcie i rozliczenie.**

Każde zlecenie powinno mieć właściciela, zakres, termin, kryteria ukończenia i rejestr zmian. Prace poza uzgodnionym zakresem wymagają akceptacji klienta.

## 8. Model przychodów — do decyzji

Możliwe źródła przychodów, zależnie od wybranego modelu:
- opłata za analizę i wdrożenie;
- abonament za utrzymanie i wsparcie;
- opłata za wykorzystanie infrastruktury lub API;
- indywidualne projekty automatyzacji;
- szkolenia i dokumentacja.

Cennik, podatki, koszty dostawców i marża wymagają osobnego opracowania. Nie należy obiecywać bezpłatnej usługi, jeśli generuje ona koszty, których firma nie jest w stanie pokryć.

## 9. Plan wdrożenia

### Faza 0 — fundamenty
- potwierdzenie formy prawnej i zasad współpracy;
- ustalenie zakresu pierwszej usługi;
- przygotowanie regulaminu, umów i informacji o prywatności.

### Faza 1 — prototyp
- jedno środowisko testowe;
- jeden backend i panel;
- jeden adapter AI;
- komunikacja agent–agent z jawnym logiem;
- zatwierdzanie działań przez człowieka.

### Faza 2 — pilotaż klienta
- odrębna przestrzeń klienta;
- autoryzacja i cofanie dostępu;
- testy bezpieczeństwa i scenariusze awaryjne;
- dokumentacja wdrożenia i odbiór.

### Faza 3 — rozwój
- kolejne adaptery;
- rozbudowa automatyzacji;
- monitoring, wsparcie i model rozliczeń;
- audyt bezpieczeństwa przed skalowaniem.

## 10. Wskaźniki jakości

- odsetek zadań zakończonych poprawnie;
- czas od zgłoszenia do rezultatu;
- liczba błędów i incydentów;
- liczba działań wymagających ręcznej korekty;
- koszt obsługi zadania;
- satysfakcja klienta;
- czas potrzebny do odłączenia integracji i zwrotu danych.

## 11. Decyzje otwarte

Do zatwierdzenia przez założyciela i ewentualnych wspólników:
1. forma prawna i kraj rejestracji;
2. skład wspólników, udziały i zasady reprezentacji;
3. pierwsza grupa klientów i konkretna usługa;
4. polityka cenowa i budżet;
5. dostawcy AI i infrastruktury;
6. zasady przechowywania danych i okres retencji;
7. odpowiedzialność za wsparcie i incydenty.

## 12. Status dokumentu

Wersja 0.1 jest punktem wyjścia do dyskusji. Nie oznacza, że BINARE AI HUB jest już wdrożony, że integracje działają produkcyjnie ani że opisane role zostały formalnie obsadzone. Każdy element należy oznaczyć jako **planowany**, **w budowie**, **przetestowany** lub **produkcyjny**.

---
**BINARE — człowiek wyznacza kierunek. Technologia pomaga go realizować.**
