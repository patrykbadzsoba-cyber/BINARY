#!/usr/bin/env python3
"""Generate the Mother Earth audiobook with Chatterbox Multilingual V3.

The voice reference is synthesized locally with the MIT-licensed Polish
Piper Gosia voice. Chatterbox then performs expressive multilingual synthesis.
No paid API key is used. The remote Hugging Face Space may still apply queue
or usage limits.
"""
from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf
from gradio_client import Client, handle_file

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "WOŁANIE_MATKI_ZIEMI_AUDIOBOOK_PL.md"
MODE_FILE = ROOT / "tools" / "tts" / "mode.txt"
MODEL_DIR = Path("/tmp/piper-model")
PIPER_MODEL = MODEL_DIR / "pl_PL-gosia-medium.onnx"
PIPER_CONFIG = MODEL_DIR / "pl_PL-gosia-medium.onnx.json"
VOICE_REFERENCE = Path("/tmp/mother-earth-female-reference.wav")
OUTPUT_DIR = ROOT / "audio"
SPACE = "ResembleAI/Chatterbox-Multilingual-TTS-V3"
MAX_CHARS = 280
SAMPLE_RATE_FALLBACK = 24000

REFERENCE_TEXT = (
    "Jestem Ziemią... Pamiętam wasz pierwszy oddech. "
    "Nie proszę was o doskonałość. Proszę, posłuchajcie mnie. "
    "Mówię do was z troską. Jeszcze nie jest za późno."
)

def log(message: str) -> None:
    print(message, flush=True)

def download(url: str, destination: Path, min_bytes: int = 100) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() and destination.stat().st_size >= min_bytes:
        return
    log(f"Downloading {destination.name} …")
    request = urllib.request.Request(url, headers={"User-Agent": "NEURAL-LINK-Audiobook-Bot/1.0"})
    with urllib.request.urlopen(request, timeout=180) as response, destination.open("wb") as out:
        shutil.copyfileobj(response, out)
    if destination.stat().st_size < min_bytes:
        raise RuntimeError(f"Downloaded file is unexpectedly small: {destination} ({destination.stat().st_size} bytes)")

def prepare_female_reference() -> Path:
    base = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pl/pl_PL/gosia/medium"
    download(f"{base}/pl_PL-gosia-medium.onnx", PIPER_MODEL, min_bytes=10_000_000)
    download(f"{base}/pl_PL-gosia-medium.onnx.json", PIPER_CONFIG, min_bytes=500)
    command = [
        "piper", "--model", str(PIPER_MODEL), "--config", str(PIPER_CONFIG),
        "--output_file", str(VOICE_REFERENCE),
    ]
    log("Creating a Polish female reference voice (Gosia, MIT model) …")
    subprocess.run(command, input=REFERENCE_TEXT, text=True, check=True, timeout=180)
    if not VOICE_REFERENCE.exists() or VOICE_REFERENCE.stat().st_size < 10_000:
        raise RuntimeError("Piper did not create the female reference sample.")
    return VOICE_REFERENCE

def plain_markdown(text: str) -> str:
    text = re.sub(r"\*\*(.*?)\*\*", r"\1", text)
    text = re.sub(r"\*(.*?)\*", r"\1", text)
    text = re.sub(r"`([^`]*)`", r"\1", text)
    return text.strip()

def parse_sections() -> list[tuple[str, list[str]]]:
    content = SOURCE.read_text(encoding="utf-8")
    marker = "### Tekst audiobooka"
    if marker not in content:
        raise RuntimeError("The audiobook source section was not found.")
    content = content.split(marker, 1)[1]
    content = content.split("\n---", 1)[0]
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

    for raw_line in content.splitlines():
        line = raw_line.strip()
        if not line:
            flush_paragraph()
            continue
        if line.startswith("## "):
            flush_section()
            current_title = plain_markdown(line[3:])
            continue
        if line.startswith("#"):
            continue
        buffer.append(line)

    flush_section()
    if not sections:
        raise RuntimeError("No audiobook chapters were parsed.")
    return sections

def split_long_sentence(sentence: str, limit: int) -> list[str]:
    words = sentence.split()
    pieces: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if len(candidate) > limit and current:
            pieces.append(current)
            current = word
        else:
            current = candidate
    if current:
        pieces.append(current)
    return pieces

def make_chunks(sections: list[tuple[str, list[str]]]) -> list[dict[str, Any]]:
    chunks: list[dict[str, Any]] = []
    for chapter_index, (title, paragraphs) in enumerate(sections):
        blocks = [("chapter", title)] + [("paragraph", p) for p in paragraphs]
        for kind, block in blocks:
            sentences = re.split(r"(?<=[.!?…])\s+", block)
            local: list[str] = []
            current = ""
            for sentence in sentences:
                for part in split_long_sentence(sentence.strip(), MAX_CHARS):
                    candidate = f"{current} {part}".strip()
                    if len(candidate) > MAX_CHARS and current:
                        local.append(current)
                        current = part
                    else:
                        current = candidate
            if current:
                local.append(current)
            for index, text in enumerate(local):
                chunks.append({
                    "text": text,
                    "chapter": title,
                    "chapter_index": chapter_index,
                    "kind": kind,
                    "first_in_block": index == 0,
                    "first_in_chapter": kind == "chapter" and index == 0,
                })
    return chunks

def extract_audio(result: Any) -> tuple[int, np.ndarray]:
    # Gradio may return (sample_rate, ndarray), a local file path, or a file dict.
    if isinstance(result, tuple) and len(result) == 2:
        try:
            sr = int(result[0])
            audio = np.asarray(result[1], dtype=np.float32)
            if audio.size:
                return sr, np.squeeze(audio)
        except (TypeError, ValueError):
            pass
    if isinstance(result, dict):
        path = result.get("path") or result.get("name")
        if path and Path(path).exists():
            audio, sr = sf.read(path, dtype="float32")
            return int(sr), np.squeeze(audio)
    if isinstance(result, str) and Path(result).exists():
        audio, sr = sf.read(result, dtype="float32")
        return int(sr), np.squeeze(audio)
    raise RuntimeError(f"Unsupported audio response from Chatterbox: {type(result).__name__}")

def emotional_profile(chunk: dict[str, Any]) -> tuple[float, float, float]:
    """Expressive but intelligible acting arc, with slower CFG/Pace for drama."""
    chapter = int(chunk["chapter_index"])
    profiles = {
        0: (0.78, 0.72, 0.34),  # intimate, maternal opening
        1: (0.80, 0.70, 0.34),  # tenderness and memory
        2: (0.74, 0.70, 0.36),  # wonder, warmth, soft awe
        3: (0.78, 0.70, 0.34),  # care and belonging
        4: (0.92, 0.70, 0.31),  # sadness and rising concern
        5: (1.02, 0.70, 0.29),  # direct plea, grief held under control
        6: (1.08, 0.70, 0.28),  # emotional peak: vulnerable pleading
        7: (0.88, 0.68, 0.33),  # gathering courage
        8: (0.86, 0.68, 0.34),  # hope without false triumph
        9: (0.78, 0.68, 0.36),  # gratitude and remembrance
        10: (0.76, 0.68, 0.36), # reflective quiet
        11: (0.86, 0.68, 0.34), # invitation to work together
        12: (0.96, 0.70, 0.30), # personal, urgent appeal
        13: (1.04, 0.70, 0.29), # last appeal, emotional but intelligible
        14: (0.92, 0.68, 0.32), # epilogue: tenderness and dignity
    }
    return profiles.get(chapter, (0.86, 0.70, 0.33))

def synthesize_chunk(
    client: Client, reference: Path, chunk: dict[str, Any], chunk_number: int
) -> tuple[int, np.ndarray]:
    # Chatterbox Multilingual TTS V3 order is:
    # text, reference audio, language, exaggeration, temperature, seed, CFG/Pace.
    exaggeration, temperature, cfg_weight = emotional_profile(chunk)
    last_error: Exception | None = None
    for attempt in range(1, 4):
        try:
            result = client.predict(
                chunk["text"],
                handle_file(str(reference)),
                "pl",
                exaggeration,
                temperature,
                chunk_number * 7919 + attempt,
                cfg_weight,
                api_name="/generate_tts_audio",
            )
            return extract_audio(result)
        except Exception as exc:
            last_error = exc
            log(
                f"Chunk {chunk_number} attempt {attempt}/3 failed "
                f"(emotion={exaggeration:.2f}, cfg={cfg_weight:.2f}): {exc}"
            )
            if attempt < 3:
                time.sleep(4 * attempt)
    raise RuntimeError(f"Chatterbox failed after three attempts: {last_error}")

def main() -> None:
    mode = MODE_FILE.read_text(encoding="utf-8").strip().lower() if MODE_FILE.exists() else "full"
    if mode not in {"preview", "full"}:
        raise RuntimeError("tools/tts/mode.txt must contain 'preview' or 'full'.")

    sections = parse_sections()
    if mode == "preview":
        sections = sections[:1]
        # Keep the prologue opening short enough for a real voice-quality check.
        sections[0] = (sections[0][0], sections[0][1][:3])

    chunks = make_chunks(sections)
    if mode == "preview":
        chunks = chunks[:5]

    log(f"Mode: {mode}. Chapters: {len(sections)}. Audio chunks: {len(chunks)}.")
    reference = prepare_female_reference()
    client = Client(SPACE, verbose=True)

    rendered: list[np.ndarray] = []
    chapter_marks: list[tuple[str, float]] = []
    current_sr: int | None = None
    total_seconds = 0.0

    for index, chunk in enumerate(chunks, start=1):
        if chunk["first_in_chapter"]:
            if total_seconds:
                pause = 2.5 if chunk["chapter_index"] in {5, 6, 13} else 1.9
                rendered.append(np.zeros(int((current_sr or SAMPLE_RATE_FALLBACK) * pause), dtype=np.float32))
                total_seconds += pause
            chapter_marks.append((chunk["chapter"], total_seconds))
        elif chunk["first_in_block"] and chunk["kind"] == "paragraph":
            pause = 1.0 if chunk["chapter_index"] in {5, 6, 13} else 0.72
            rendered.append(np.zeros(int((current_sr or SAMPLE_RATE_FALLBACK) * pause), dtype=np.float32))
            total_seconds += pause

        log(f"[{index}/{len(chunks)}] {chunk['chapter']}: {chunk['text'][:88]}")
        sr, audio = synthesize_chunk(client, reference, chunk, index)
        if audio.ndim > 1:
            audio = np.mean(audio, axis=-1)
        if current_sr is None:
            current_sr = sr
        elif sr != current_sr:
            raise RuntimeError(f"Sample-rate changed mid-render: {current_sr} -> {sr}")
        audio = np.asarray(audio, dtype=np.float32).flatten()
        rendered.append(audio)
        total_seconds += len(audio) / sr

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    stem = "wołanie-matki-ziemi-preview" if mode == "preview" else "wołanie-matki-ziemi"
    wav_path = OUTPUT_DIR / f"{stem}.wav"
    mp3_path = OUTPUT_DIR / f"{stem}.mp3"
    sf.write(wav_path, np.concatenate(rendered), current_sr or SAMPLE_RATE_FALLBACK)
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(wav_path), "-c:a", "libmp3lame", "-b:a", "192k", str(mp3_path)],
        check=True,
        timeout=600,
    )
    wav_path.unlink(missing_ok=True)

    log(f"Created {mp3_path} ({mp3_path.stat().st_size:,} bytes), approx. {total_seconds/60:.1f} minutes.")
    log("Chapter marks: " + "; ".join(f"{name} @ {seconds:.1f}s" for name, seconds in chapter_marks))
    (OUTPUT_DIR / f"{stem}.txt").write_text(
        "\n".join(f"{name}\t{seconds:.3f}" for name, seconds in chapter_marks),
        encoding="utf-8",
    )

if __name__ == "__main__":
    main()
