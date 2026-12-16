#!/usr/bin/env python3
from __future__ import annotations
import re, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
import wilga

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "WOŁANIE_MATKI_ZIEMI_AUDIOBOOK_PL.md"
AUDIO = ROOT / "audio"
TMP = AUDIO / ".wilga-tmp"
SR = 24000

def clean(s):
    s = re.sub(r"\*\*(.*?)\*\*", r"\1", s)
    s = re.sub(r"\*(.*?)\*", r"\1", s)
    s = re.sub(r"`([^`]*)`", r"\1", s)
    return s.strip()

def parse_sections():
    text = SOURCE.read_text(encoding="utf-8")
    marker = "### Tekst audiobooka"
    if marker not in text:
        raise RuntimeError("Nie znaleziono sekcji audiobooka.")
    text = text.split(marker, 1)[1].split("\n---", 1)[0]
    sections, title, paragraphs, buffer = [], "Prolog", [], []
    def flush_paragraph():
        if buffer:
            value = clean(" ".join(buffer))
            if value:
                paragraphs.append(value)
            buffer.clear()
    def flush_section():
        flush_paragraph()
        if paragraphs:
            sections.append((title, " ".join(paragraphs)))
            paragraphs.clear()
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            flush_paragraph()
        elif line.startswith("## "):
            flush_section()
            title = clean(line[3:])
        elif not line.startswith("#"):
            buffer.append(line)
    flush_section()
    if not sections:
        raise RuntimeError("Tekst audiobooka jest pusty.")
    return sections

def main():
    AUDIO.mkdir(exist_ok=True)
    TMP.mkdir(exist_ok=True)
    sections = parse_sections()
    print(f"Rozdziały do nagrania: {len(sections)}", flush=True)
    print("Ładuję Wilga PL na CPU.", flush=True)
    model = wilga.load("pl")
    voices = wilga.voices()
    print(f"Dostępne głosy: {voices!r}", flush=True)
    available = tuple(getattr(model, "voices", ()))
    candidates = ("nela", "marta", "dorota", "zosia")
    voice = next((name for name in candidates if name in available), None)
    if not voice:
        raise RuntimeError(f"Nie rozpoznano dostępnej kobiecej barwy Wilga: {available!r}")
    print(f"Wybrany głos: {voice}; tempo 0.88; pauza 0.72 s.", flush=True)

    segments, marks, elapsed = [], [], 0.0
    for i, (title, body) in enumerate(sections, 1):
        if i > 1:
            silence = np.zeros(round(SR * 1.8), dtype=np.float32)
            segments.append(silence)
            elapsed += len(silence) / SR
        marks.append(f"{title}\t{elapsed:.3f}")
        wav = TMP / f"chapter-{i:02d}.wav"
        print(f"[{i}/{len(sections)}] {title}", flush=True)
        model.save(f"{title}. {body}", str(wav), voice=voice,
                   speed=0.88, pitch_shift=0.0, pitch_range=1.0,
                   sentence_gap=0.72)
        data, rate = sf.read(wav, dtype="float32")
        if rate != SR:
            raise RuntimeError(f"Nieoczekiwane próbkowanie: {rate}")
        if data.ndim > 1:
            data = data.mean(axis=1)
        data = np.asarray(data, dtype=np.float32).reshape(-1)
        segments.append(data)
        elapsed += len(data) / SR
        print(f"Rozdział gotowy: {len(data)/SR/60:.2f} min", flush=True)

    raw = np.concatenate(segments)
    raw_wav = AUDIO / "wolanie-matki-ziemi-nela-raw.wav"
    raw_flac = AUDIO / "wolanie-matki-ziemi-nela-raw.flac"
    master_mp3 = AUDIO / "wolanie-matki-ziemi-nela.mp3"
    sf.write(raw_wav, raw, SR, subtype="PCM_16")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_wav),
                    "-c:a", "flac", "-compression_level", "8", str(raw_flac)],
                   check=True, timeout=600)
    audio_filter = ("highpass=f=70,lowpass=f=12000,"
                    "equalizer=f=180:t=q:w=1:g=1.0,"
                    "equalizer=f=3200:t=q:w=1:g=1.2,"
                    "acompressor=threshold=-20dB:ratio=2.0:attack=18:release=240:makeup=1.5,"
                    "loudnorm=I=-16:TP=-1.5:LRA=11")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_wav),
                    "-af", audio_filter, "-c:a", "libmp3lame", "-b:a", "192k",
                    "-id3v2_version", "3", "-metadata", "title=Wołanie Matki Ziemi",
                    "-metadata", f"artist=NEURO LEAGUE OPEN · Wilga {voice}",
                    "-metadata", "album=Wołanie Matki Ziemi", str(master_mp3)],
                   check=True, timeout=900)
    (AUDIO / "wolanie-matki-ziemi-nela.txt").write_text("\n".join(marks), encoding="utf-8")
    raw_wav.unlink(missing_ok=True)
    print(f"Gotowy FLAC bez masteringu: {raw_flac.stat().st_size:,} bajtów", flush=True)
    print(f"Gotowy MP3 po masteringu: {master_mp3.stat().st_size:,} bajtów", flush=True)
    print(f"Czas nagrania: {elapsed/60:.1f} min; głos: {voice}", flush=True)
    for path in TMP.glob("*"):
        path.unlink(missing_ok=True)
    TMP.rmdir()

if __name__ == "__main__":
    main()
