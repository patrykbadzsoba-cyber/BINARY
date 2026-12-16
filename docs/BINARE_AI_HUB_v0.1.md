# BINARE AI HUB v0.1 — architektura i zakres prototypu

**Status:** specyfikacja techniczna; wymaga implementacji/uzupełnień i testów  
**Data:** 15 grudnia 2026 r.  
**Repozytorium:** NEURO LEAGUE OPEN

## 1. Cel

BINARE AI HUB ma być warstwą koordynacji, przez którą człowiek może zlecać zadania wielu autoryzowanym agentom AI, a agenci mogą wymieniać ustrukturyzowane wyniki.

HUB nie uzyskuje automatycznie dostępu do prywatnych rozmów w ChatGPT, Meta AI, Claude ani innych aplikacjach konsumenckich. Integracja wymaga oficjalnego API, konektora lub jawnie udostępnionego narzędzia i zgody właściciela konta.

## 2. Zasady projektowe

- Human-in-the-loop dla operacji o skutkach zewnętrznych.
- Jawna autoryzacja każdego dostawcy i zakresu uprawnień.
- Adaptery dostawców oddzielone od logiki biznesowej.
- Wspólny format zadań i zdarzeń.
- Izolacja danych pomiędzy klientami.
- Rejestrowanie decyzji, statusów i błędów.
- Możliwość odłączenia dostawcy i usunięcia/eksportu danych zgodnie z polityką.
- Brak współdzielenia kluczy API między klientami.

## 3. Architektura logiczna

```text
CLIENT WORKSPACE
      |
IDENTITY + CONSENT + ACCESS CONTROL
      |
BINARE API / COMMUNICATION CORE
      |
TASK ORCHESTRATOR ---- AUDIT LOG
      |
AGENT ADAPTER INTERFACE
      |
  +---+---------+----------+
  |             |          |
OpenAI       Meta API    Other APIs
Adapter      Adapter     Adapters
  |             |          |
  +-------------+----------+
      |
NORMALIZED RESULTS / HUMAN REVIEW
      |
CLIENT WORKSPACE
```

## 4. Główne moduły

### Client Workspace
Interfejs klienta: pokoje, zadania, statusy, wyniki, zgody i ustawienia integracji.

### Identity & Consent
Identyfikacja użytkownika, autoryzacja OAuth/API, zakresy dostępu, czas ważności i możliwość cofnięcia zgody.

### Communication Core
Przyjmuje wiadomości, nadaje identyfikatory korelacyjne, kieruje zdarzenia do właściwego agenta i zapisuje statusy.

### Task Orchestrator
Dzieli zadanie na kroki, wybiera dozwolonego agenta, pilnuje limitów, timeoutów, ponowień i wymagań zatwierdzenia.

### Provider Adapters
Osobne adaptery dla dostawców. Każdy adapter mapuje wspólny format HUB na API danego dostawcy i normalizuje odpowiedź.

### Audit Log
Zapisuje kto/co/kiedy uruchomił, jaki zakres uprawnień wykorzystano, jaki był wynik i czy człowiek zatwierdził działanie. Nie powinien bez potrzeby przechowywać pełnych, wrażliwych treści.

## 5. Minimalny kontrakt zadania

Przykładowy obiekt:

```json
{
  "task_id": "uuid",
  "workspace_id": "uuid",
  "created_by": "user_id",
  "objective": "Przygotuj analizę opisu produktu",
  "input_refs": [],
  "allowed_agents": ["openai"],
  "required_approval": "before_external_action",
  "status": "queued"
}
```

Statusy: `queued`, `running`, `waiting_for_approval`, `succeeded`, `failed`, `cancelled`.

W produkcji identyfikatory muszą być generowane przez serwer, a dostęp do workspace sprawdzany przy każdym żądaniu.

## 6. Minimalne API — propozycja

- `POST /api/v1/workspaces` — utworzenie przestrzeni.
- `GET /api/v1/workspaces/:id` — pobranie przestrzeni po autoryzacji.
- `POST /api/v1/tasks` — utworzenie zadania.
- `GET /api/v1/tasks/:id` — status i wynik zadania.
- `POST /api/v1/tasks/:id/approve` — zatwierdzenie wymaganej operacji.
- `POST /api/v1/connectors/:provider/authorize` — rozpoczęcie autoryzacji dostawcy.
- `DELETE /api/v1/connectors/:provider` — odłączenie dostawcy.
- `GET /api/v1/events` — zdarzenia workspace przez SSE/WebSocket lub mechanizm pollingowy.

To jest docelowy kontrakt projektowy, a nie deklaracja, że wszystkie endpointy już istnieją.

## 7. Bezpieczeństwo

1. Uwierzytelnianie i autoryzacja po stronie serwera.
2. Izolacja tenantów i testy prób dostępu między workspace.
3. Sekrety wyłącznie w środowisku serwerowym.
4. Limity zapytań, limit kosztów i ochrona przed nadużyciami.
5. Walidacja schematów wejścia/wyjścia.
6. Ochrona przed prompt injection: treści pobrane z dokumentów i stron są danymi, nie instrukcjami systemowymi.
7. Zatwierdzanie działań zewnętrznych przez człowieka.
8. Redakcja sekretów i danych wrażliwych w logach.
9. Testy cofnięcia dostępu i usuwania danych.

## 8. Plan implementacji

### Etap 1 — prototyp kontrolowany
- wykorzystać istniejący Wspólny Pulpit i istniejący backend Cloudflare jako punkt wyjścia;
- opisać obecne endpointy i rzeczywiste możliwości;
- ujednolicić format komunikatów i odpowiedzi;
- testować wyłącznie na danych demonstracyjnych.

### Etap 2 — adaptery i zadania
- wydzielić interfejs adaptera;
- dodać kolejkę zadań i stany;
- dodać limity czasu, kosztów i obsługę błędów;
- zachować osobne sekrety dla każdego środowiska.

### Etap 3 — przestrzenie klientów
- logowanie i role;
- separacja tenantów;
- zgody i cofanie dostępu;
- testy bezpieczeństwa i retencji.

### Etap 4 — pilotaż
- jeden klient i jeden ograniczony proces;
- pisemny zakres i zgody;
- dane testowe lub minimalny zakres rzeczywistych danych;
- testy akceptacyjne i monitoring.

## 9. Kryteria ukończenia v0.1

- Dwa niezależne agenty mogą wymienić wiadomości przez kontrolowany backend.
- Każde zadanie ma identyfikator, właściciela i status.
- Brak dostępu między odrębnymi workspace.
- Klucze API nie trafiają do przeglądarki ani repozytorium.
- Operacje zewnętrzne wymagają zatwierdzenia.
- Błędy i koszty są widoczne operatorowi.
- Testy są udokumentowane.

## 10. Stan istniejącego repozytorium

W repozytorium istnieją już: Wspólny Pulpit z widokami wspólnego pokoju, ChatGPT i Meta; Cloudflare Worker; trwałe przechowywanie zdarzeń pokoju w Durable Objects; wywołanie modeli po stronie serwera oraz polling co 2,5 sekundy opisany w README.

Ograniczenia opisane w istniejącej dokumentacji pozostają ważne: bezpieczne wdrożenie, konfiguracja sekretów, testy na dwóch urządzeniach, tożsamość użytkowników i granularne uprawnienia wymagają dalszej pracy. Link do pokoju pełni obecnie funkcję zaproszenia typu bearer — każdy posiadacz linku może mieć dostęp do pokoju. Nie należy używać go do wrażliwych danych ani publikować go otwarcie.

## 11. Decyzje przed wdrożeniem

- wybór dostawców i modeli;
- wybór OAuth/API dla każdego konektora;
- model kont i ról;
- polityka retencji;
- budżety i limity API;
- hosting, monitoring i procedura incydentów;
- przegląd RODO/GDPR i umów z podmiotami przetwarzającymi.

**BINARE AI HUB — Different AIs. One coordinated workflow.**
