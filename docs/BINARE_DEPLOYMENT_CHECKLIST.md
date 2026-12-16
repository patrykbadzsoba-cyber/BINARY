# BINARE AI Hub — uruchomienie i kontrola wdrożenia

## Zmiany zapisane w repozytorium

- `worker.js`: `POST /api/binare/coordinate` realizuje sekwencję OpenAI → Meta → OpenAI.
- `hub.html`: formularz wspólnego pulpitu korzysta teraz z endpointu koordynacji i zapisuje w pokoju plan BINARE, niezależną analizę Meta oraz końcową odpowiedź koordynatora.
- `.github/workflows/deploy-worker.yml`: istniejący workflow wdraża Cloudflare Worker po ręcznym uruchomieniu lub po zmianach w wybranych plikach.

## Wymagane sekrety Cloudflare Worker

W ustawieniach Workera `neuro-league-open-api` muszą istnieć:
- `OPENAI_API_KEY`
- `META_MODEL_API_KEY`

Opcjonalne zmienne:
- `OPENAI_MODEL`
- `META_MODEL`

Sekrety dodaje się w Cloudflare jako Worker Secrets. Nie należy umieszczać ich w repozytorium, HTML, JavaScript ani wiadomościach.

## Wymagane sekrety GitHub Actions

W repozytorium: Settings → Secrets and variables → Actions:
- `CLOUDFLARE_API_TOKEN` — token z uprawnieniem edycji Workers Scripts dla właściwego konta.
- `CLOUDFLARE_ACCOUNT_ID` — identyfikator konta Cloudflare.

## Uruchomienie

1. Otwórz GitHub → Actions → Deploy NEURO LEAGUE OPEN API.
2. Wybierz Run workflow, jeśli automatyczne wdrożenie po commicie nie wystartowało.
3. Po sukcesie odczytaj adres Workera z logów/ustawień Cloudflare.
4. Otwórz `https://ADRES-WORKERA/health`.
5. Potwierdź `openaiConfigured: true` oraz `metaConfigured: true`.
6. W NEURO OPEN DESKTOP wpisz adres Workera w sekcji „Połączenie backendu” i kliknij „Sprawdź połączenie”.
7. Wyślij testową wiadomość. Oczekiwane są trzy wpisy: plan BINARE, niezależna recenzja Meta i końcowa koordynacja BINARE.

## Granica statusu

Zmiany w kodzie i konfiguracji repozytorium zostały zapisane. Nie mam w tej sesji dostępu administracyjnego do konta Cloudflare ani wartości kluczy API, więc nie mogę samodzielnie dodać sekretów, ustawić adresu Workera ani potwierdzić produkcyjnego połączenia. Nie wolno uznawać integracji za aktywną, dopóki test `/health` i rzeczywista runda agentów nie zakończą się powodzeniem.
