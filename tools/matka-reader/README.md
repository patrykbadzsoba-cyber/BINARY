# Matka Ziemia — otwarty agent lektorski

Ten katalog zawiera samodzielny agent TTS do czytania audiobooka **„Wołanie Matki Ziemi”** po polsku.

## Co robi

- Projektuje stały, kobiecy głos po polsku: dojrzały, ciepły, naturalny, z niższą barwą.
- Czyta tekst z pliku Markdown, automatycznie pomijając notę techniczną i zaczynając od prologu.
- Dzieli długi audiobook na krótsze fragmenty, ponieważ model stabilniej generuje krótkie segmenty.
- Zachowuje tę samą barwę głosu w całym audiobooku, używając jednego pliku referencyjnego.
- Zmienia wskazówki aktorskie zależnie od rozdziału: czułość, żal, troska, błaganie, nadzieja.
- Składa fragmenty w jeden plik MP3 i zapisuje znaczniki początku rozdziałów.

## Silnik i licencja

Agent używa **VoxCPM2** od OpenBMB. Model obsługuje język polski, projektowanie głosu na podstawie opisu, sterowanie emocją i tempem oraz generowanie dźwięku 48 kHz. Kod i wagi udostępniono na licencji Apache 2.0.

Repozytorium modelu: https://github.com/OpenBMB/VoxCPM  
Dokumentacja: https://voxcpm.readthedocs.io/en/latest/  
Licencja: Apache-2.0

## Wymagania

- Windows 10/11, Linux lub macOS.
- Python 3.10–3.12; zalecane 3.11.
- Kilka GB wolnego miejsca na pobranie modelu.
- GPU NVIDIA z około 8 GB VRAM jest zalecane. Model może pracować też na CPU, ale wtedy generowanie audiobooka może potrwać znacznie dłużej.
- Przy uruchomieniu automatycznym model wybiera CUDA, Apple MPS lub CPU.

## Windows — uruchomienie

1. Zainstaluj Python 3.10, 3.11 albo 3.12.
2. Pobierz lub sklonuj repozytorium NEURO LEAGUE OPEN.
3. Otwórz katalog tools/matka-reader.
4. Uruchom start_windows.bat.
5. Wybierz 1, aby wygenerować próbkę prologu, albo 2, aby wygenerować cały audiobook.

Pierwsze uruchomienie instaluje biblioteki i pobiera wagi modelu. Pliki nie są pobierane ponownie przy każdym uruchomieniu.

## Google Colab — uruchomienie bez instalowania na Windows

Notebook do uruchomienia w chmurze: [Otwórz agenta w Google Colab](https://colab.research.google.com/github/patrykbadzsoba-cyber/neuro-league-open/blob/main/tools/matka-reader/Matka_Ziemia_VoxCPM2_Colab.ipynb).

W Colab wybierz środowisko GPU, uruchom komórki instalacyjne i odsłuchaj próbkę prologu. Jeśli głos spełnia oczekiwania, uruchom komórkę generującą całość i pobierz MP3. Darmowy GPU zależy od bieżących limitów Colab.

## Uruchomienie ręczne

W terminalu, w tym katalogu:

~~~powershell
py -3.11 -m venv .venv
.venv\Scripts\activate
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

# Próbka — sam prolog
python agent.py --preview --device auto

# Cały audiobook
python agent.py --device auto
~~~

Na Linux/macOS aktywacja środowiska to: source .venv/bin/activate

## Wyniki

Domyślnie agent zapisuje:

- audio/wołanie-matki-ziemi-voxcpm2.mp3 — audiobook
- audio/wołanie-matki-ziemi-voxcpm2.txt — czas początku rozdziałów
- audio/matka-ziemia-glos-referencyjny.wav — głos, którego barwa jest zachowana we wszystkich częściach

Opcja --new-voice tworzy nowy głos referencyjny. Opcja --reference-audio pozwala przekazać własne nagranie kobiecego głosu, ale wyłącznie wtedy, gdy masz zgodę osoby nagranej.

## Sterowanie narracją

Stała tożsamość głosu jest tworzona z opisu kobiecej narratorki. Wskazówki aktorskie zmieniają się per rozdział: rozdziały o cierpieniu otrzymują głębszy, bardziej przejęty ton, a fragmenty o współpracy i odbudowie — cieplejszy i pełen nadziei. Model sam generuje intonację; kod nie udaje, że suwak szybkości potrafi zastąpić aktorstwo.

To nadal synteza AI. Przed publikacją trzeba odsłuchać całość, poprawić ewentualne błędy wymowy i zatwierdzić ostateczne nagranie.
