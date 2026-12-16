#!/usr/bin/env python3
"""Generate the Polish Mother Earth audiobook with a natural neural female voice.

Uses Microsoft Edge's Zofia Neural voice through the edge-tts client. This is
not Windows' installed narrator and needs no API key. The script directs
delivery scene-by-scene through speaking rate, pitch, punctuation and pauses.
"""
from __future__ import annotations

import asyncio
import os
import re
import subprocess
import time
from pathlib import Path
from typing import Any

import edge_tts
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "WOŁANIE_MATKI_ZIEMI_AUDIOBOOK_PL.md"
MODE_FILE = ROOT / "tools" / "tts" / "mode.txt"
OUTPUT_DIR = ROOT / "audio"
VOICE = "pl-PL-ZofiaNeural"
SAMPLE_RATE = 24000
MAX_CHARS = 1100

def log(message: str) -> None:
    print(message, flush=True)

def plain_markdown(text: str) -> str:
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"`([^`]*)`", r"\1", text)
    return text.strip()

def parse_sections() -> list[tuple[str, list[str]]]:
    content = SOURCE.read_text(encoding="utf-8")
    marker = "### Tekst audiobooka"
    if marker not in content:
        raise RuntimeError("Nie znaleziono sekcji tekstu audiobooka.")
    content = content.split(marker, 1)[1].split("\n---", 1)[0]
    sections: list[tuple[str, list[str]]] = []
    current_title = "Prolog"
    current_paragraphs: list[str] = []
    buffer: list[str] = []

    def flush_paragraph() -> None:
        if buffer:
            value = plain_markdown(" ".join(buffer))
            if value:
                current_paragraphs.append(value)
            buffer.clear()

    def flush_section() -> None:
        flush_paragraph()
        if current_paragraphs:
            sections.append((current_title, current_paragraphs.copy()))
            current_paragraphs.clear()

    for raw in content.splitlines():
        line = raw.strip()
        if not line:
            flush_paragraph()
        elif line.startswith("## "):
            flush_section()
            current_title = plain_markdown(line[3:])
        elif not line.startswith("#"):
            buffer.append(line)
    flush_section()
    if not sections:
        raise RuntimeError("Tekst audiobooka jest pusty.")
    return sections

def split_text(text: str, limit: int = MAX_CHARS) -> list[str]:
    sentences = re.split(r"(?<=[.!?…])\s+", text.strip())
    result: list[str] = []
    current = ""
    for sentence in sentences:
        words = sentence.split()
        part = ""
        for word in words:
            candidate = f"{part} {word}".strip()
            if len(candidate) > limit and part:
                if current:
                    result.append(current.strip())
                    current = ""
                result.append(part.strip())
                part = word
            else:
                part = candidate
        if part:
            candidate = f"{current} {part}".strip()
            if len(candidate) > limit and current:
                result.append(current.strip())
                current = part
            else:
                current = candidate
    if current:
        result.append(current.strip())
    return result

def scene_profile(chapter_index: int) -> tuple[str, str]:
    # rate is intentionally slower in the grief/pleading arc; pitch is subtly
    # lowered there, then gradually lifted as the story moves towards hope.
    profiles = {
        0: ("-7%", "-1Hz"),   # close, intimate, motherly invitation
        1: ("-6%", "-1Hz"),   # tenderness and memory
        2: ("-4%", "+0Hz"),   # wonder and beauty
        3: ("-6%", "-1Hz"),   # warmth and belonging
        4: ("-9%", "-2Hz"),   # sadness and growing concern
        5: ("-11%", "-2Hz"),  # sorrow, urgent plea
        6: ("-12%", "-2Hz"),  # vulnerable, desperate appeal
        7: ("-7%", "-1Hz"),   # gathers strength
        8: ("-6%", "+0Hz"),   # hope, but no triumphalism
        9: ("-6%", "-1Hz"),   # gratitude and remembrance
        10: ("-8%", "-1Hz"),  # reflective silence
        11: ("-6%", "+0Hz"),  # invitation to cooperate
        12: ("-10%", "-2Hz"), # direct personal appeal
        13: ("-11%", "-2Hz"), # final plea
        14: ("-8%", "-1Hz"),  # tender, dignified epilogue
    }
    return profiles.get(chapter_index, ("-7%", "-1Hz"))

async def synthesize(text: str, destination: Path, rate: str, pitch: str) -> None:
    last_error: Exception | None = None
    for attempt in range(1, 4):
        try:
            communicate = edge_tts.Communicate(
                text=text,
                voice=VOICE,
                rate=rate,
                pitch=pitch,
                volume="+0%",
            )
            await communicate.save(str(destination))
            if destination.exists() and destination.stat().st_size > 3000:
                return
            raise RuntimeError("Synteza zwróciła pusty plik.")
        except Exception as exc:
            last_error = exc
            log(f"Próba {attempt}/3 nieudana: {exc}")
            if attempt < 3:
                await asyncio.sleep(3 * attempt)
    raise RuntimeError(f"Nie udało się wygenerować fragmentu: {last_error}")

def convert_mp3_to_wav(source: Path, destination: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(source),
         "-ac", "1", "-ar", str(SAMPLE_RATE), "-c:a", "pcm_s16le", str(destination)],
        check=True, timeout=180,
    )

async def main_async() -> None:
    mode = MODE_FILE.read_text(encoding="utf-8").strip().lower() if MODE_FILE.exists() else "full"
    if mode not in {"preview", "full"}:
        raise RuntimeError("tools/tts/mode.txt musi zawierać preview albo full.")

    sections = parse_sections()
    if mode == "preview":
        sections = sections[:1]

    jobs: list[dict[str, Any]] = []
    for chapter_index, (title, paragraphs) in enumerate(sections):
        rate, pitch = scene_profile(chapter_index)
        jobs.append({"text": title, "chapter": title, "chapter_index": chapter_index,
                     "kind": "title", "rate": rate, "pitch": pitch})
        for paragraph in paragraphs:
            for piece in split_text(paragraph):
                jobs.append({"text": piece, "chapter": title, "chapter_index": chapter_index,
                             "kind": "paragraph", "rate": rate, "pitch": pitch})

    if mode == "preview":
        # About a minute or two of the real female neural voice.
        jobs = jobs[:5]

    log(f"Tryb: {mode}. Rozdziały: {len(sections)}. Fragmenty audio: {len(jobs)}. Głos: {VOICE}.")
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    tmp = OUTPUT_DIR / ".tts-tmp"
    tmp.mkdir(exist_ok=True)
    wav_segments: list[np.ndarray] = []
    chapter_marks: list[tuple[str, float]] = []
    elapsed = 0.0
    pause_before = np.zeros(int(SAMPLE_RATE * 1.0), dtype=np.float32)

    try:
        for index, job in enumerate(jobs, start=1):
            chapter_index = job["chapter_index"]
            is_new_chapter = job["kind"] == "title"
            if is_new_chapter:
                if elapsed:
                    pause = 2.4 if chapter_index in {5, 6, 13, 14} else 1.6
                    silence = np.zeros(int(SAMPLE_RATE * pause), dtype=np.float32)
                    wav_segments.append(silence)
                    elapsed += pause
                chapter_marks.append((job["chapter"], elapsed))
            elif index > 1:
                pause = 0.95 if chapter_index in {5, 6, 13, 14} else 0.68
                silence = np.zeros(int(SAMPLE_RATE * pause), dtype=np.float32)
                wav_segments.append(silence)
                elapsed += pause

            stem = f"{index:03d}"
            mp3_path = tmp / f"{stem}.mp3"
            wav_path = tmp / f"{stem}.wav"
            log(f"[{index}/{len(jobs)}] {job['chapter']} · {job['kind']} · tempo {job['rate']}")
            await synthesize(job["text"], mp3_path, job["rate"], job["pitch"])
            convert_mp3_to_wav(mp3_path, wav_path)
            audio, sr = sf.read(wav_path, dtype="float32")
            if sr != SAMPLE_RATE:
                raise RuntimeError(f"Nieoczekiwane próbkowanie: {sr}")
            if audio.ndim > 1:
                audio = np.mean(audio, axis=1)
            audio = np.asarray(audio, dtype=np.float32).flatten()
            wav_segments.append(audio)
            elapsed += len(audio) / SAMPLE_RATE

        stem = "wołanie-matki-ziemi-preview" if mode == "preview" else "wołanie-matki-ziemi"
        final_wav = tmp / f"{stem}.wav"
        final_mp3 = OUTPUT_DIR / f"{stem}.mp3"
        sf.write(final_wav, np.concatenate(wav_segments), SAMPLE_RATE)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(final_wav),
             "-c:a", "libmp3lame", "-b:a", "160k", str(final_mp3)],
            check=True, timeout=600,
        )
        final_wav.unlink(missing_ok=True)
        marks = OUTPUT_DIR / f"{stem}.txt"
        marks.write_text("\n".join(f"{name}\t{sec:.3f}" for name, sec in chapter_marks), encoding="utf-8")
        log(f"Utworzono {final_mp3.name}: {final_mp3.stat().st_size:,} bajtów, około {elapsed/60:.1f} minut.")
    finally:
        for path in tmp.glob("*"):
            path.unlink(missing_ok=True)
        tmp.rmdir()

def main() -> None:
    asyncio.run(main_async())

if __name__ == "__main__":
    main()
