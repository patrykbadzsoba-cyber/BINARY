# BINARE — model współpracy agentów v0.1

## Cel

BINARE ma działać jako warstwa organizacji pracy: człowiek wyznacza cel i zatwierdza istotne decyzje, agent koordynujący rozbija pracę na zadania, a wyspecjalizowane agenty dostarczają analizy i wykonują dozwolone czynności przez autoryzowane narzędzia.

## Role w pierwszym zespole

### 1. Człowiek — właściciel celu i decyzji
- określa priorytety i oczekiwany rezultat;
- udziela dostępu do wybranych systemów;
- zatwierdza publikacje, wiadomości, płatności, zmiany danych i zobowiązania;
- może zatrzymać lub zmienić zadanie.

### 2. BINARE Coordinator — agent koordynujący
- przyjmuje polecenie człowieka;
- tworzy plan, kolejność i kryteria ukończenia;
- przekazuje kontekst agentom;
- porównuje odpowiedzi, wykrywa sprzeczności i przygotowuje decyzję;
- pilnuje statusu, zależności i raportowania;
- nie wykonuje nieautoryzowanych działań zewnętrznych.

### 3. Meta — niezależny agent przeglądu i operacji
- otrzymuje zadanie i plan koordynatora;
- niezależnie ocenia plan, wskazuje luki, ryzyka i usprawnienia;
- proponuje podział zadań i procedury;
- może dostarczać własne rozwiązania, nie musi zgadzać się z koordynatorem.

W pierwszej implementacji Meta jest wywoływana przez skonfigurowany Meta Model API. To nie jest połączenie z prywatną aplikacją Meta AI ani dostęp do historii czatów klienta.

### 4. Kolejni agenci — przyszłe role
- Research Agent — wyszukiwanie i weryfikacja źródeł;
- Developer Agent — analiza kodu, implementacja i testy;
- Client Operations Agent — obsługa zgłoszeń i dokumentacji;
- Finance/Admin Agent — przygotowanie zestawień i dokumentów do zatwierdzenia;
- QA/Security Agent — kontrola jakości, prywatności i bezpieczeństwa.

Dodatkowych agentów można podłączać przez adaptery dostawców. Ich dostęp i kompetencje muszą być jawnie zdefiniowane.

## Przepływ koordynacji v0.1

1. Człowiek wysyła zadanie.
2. BINARE Coordinator (OpenAI) tworzy plan.
3. Meta otrzymuje ten sam cel oraz plan i wykonuje niezależny przegląd.
4. BINARE Coordinator analizuje plan i uwagi Meta, po czym przygotowuje skoordynowaną odpowiedź.
5. Człowiek widzi plan, opinię Meta i wynik koordynacji.
6. Działania zewnętrzne wymagają osobnej zgody i odpowiedniego narzędzia.

## Endpoint prototypu

`POST /api/binare/coordinate`

Przykładowe żądanie:

```json
{
  "message": "Przygotuj plan wdrożenia strony BINARE",
  "history": [
    {"role": "user", "content": "Naszym celem jest uruchomienie strony firmowej"},
    {"role": "assistant", "content": "Ustaliliśmy główne obszary usług"}
  ]
}
```

Odpowiedź zawiera:
- `plan` — wstępny plan agenta koordynującego;
- `metaReview` — niezależną ocenę Meta;
- `coordination` — końcową syntezę koordynatora;
- `agents` i `workflow` — informację o użytym przepływie.

Wymagane sekrety po stronie Cloudflare Worker:
- `OPENAI_API_KEY`
- `META_MODEL_API_KEY`

Opcjonalne zmienne:
- `OPENAI_MODEL`
- `META_MODEL`

Kluczy nie wolno umieszczać w frontendzie ani repozytorium.

## Ograniczenia i stan

Kod endpointu został zapisany w repozytorium. Nie oznacza to jeszcze potwierdzonego wdrożenia Cloudflare ani udanego połączenia z dostawcami. Do uruchomienia potrzebne są poprawne sekrety i wdrożenie Workera; następnie należy wykonać test end-to-end i sprawdzić odpowiedzi obu modeli.

Endpoint wykonuje trzy wywołania modelowe sekwencyjnie (OpenAI → Meta → OpenAI), co oznacza, że ponosi koszt i opóźnienie każdego wywołania. Nie wykonuje samodzielnie zadań w zewnętrznych systemach. Jest to pętla planowania i konsultacji agentów, nie autonomiczny pracownik.

## Następny etap

- uwierzytelnianie użytkowników i izolacja przestrzeni klientów;
- trwała kolejka zadań i rejestr statusów;
- katalog agentów z opisem kompetencji i uprawnień;
- narzędzia dla agentów z zasadą najmniejszych uprawnień;
- zatwierdzanie przez człowieka operacji zewnętrznych;
- testy awarii jednego dostawcy, limitów, kosztów i bezpieczeństwa.
