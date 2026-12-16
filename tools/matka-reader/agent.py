from __future__ import annotations

import argparse
import re
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

import numpy as np
import soundfile as sf
from tqdm import tqdm

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_INPUT = ROOT / "WOŁANIE_MATKI_ZIEMI_AUDIOBOOK_PL.md"
DEFAULT_OUTPUT = ROOT / "audio" / "wołanie-matki-ziemi-voxcpm2.mp3"
MODEL_ID = "openbmb/VoxCPM2"

# Głos tworzony jest raz, a potem ten sam plik referencyjny stabilizuje barwę
# we wszystkich rozdziałach. Nie klonujemy głosu żadnej realnej osoby.
VOICE_IDENTITY = (
    "A mature Polish-speaking woman, around 50 years old. Clearly feminine, "
    "warm low-mid register, naturally resonant, slightly breathy and subtly "
    "textured. Native Polish pronunciation with precise, unhurried diction. "
    "An intimate literary audiobook narrator with a deeply human presence; "
    "not childish, not chirpy, not robotic, and never like a news announcer."
)
REFERENCE_TEXT = (
    "Nazywam się Matka Ziemia. Jestem waszym wspólnym domem. "
    "Mówię do was z miłością, ale także z ciężarem tego, co widzę."
)

STYLE_DEFAULT = (
    "Speak fluent native Polish. Deliver an intimate literary audiobook "
    "performance with natural phrasing, meaningful pauses and emotional "
    "variation. Keep the same mature female identity and clear diction."
)

STYLE_BY_KEY = [
    (("prolog", "zanim nadaliście"), 
     "Quiet, intimate and grave. Begin gently, as if speaking to one person. "
     "Use tenderness and a sense of vulnerability."),
    (("piękno",), 
     "Speak with wonder and reverence for life. Warm, spacious and quietly luminous."),
    (("poza życiem", "więcej z lepiej", "liczyć wszystko"), 
     "Let sorrow and concern come through naturally. Restrained grief, not theatrical."),
    (("nie wołam", "płaczesz", "zanim wyłączycie"), 
     "Deep compassion and restrained desperation, like a mother pleading to be heard. "
     "Let the voice tremble very slightly on important words; urgent but controlled."),
    (("energia", "pierwszy krok", "macie już", "wspólny cel", "razem"), 
     "Move from tenderness toward quiet hope. Warm, encouraging and sincere, with growing confidence."),
    (("epilog",), 
     "Tender, intimate and deeply moving. A final plea spoken with love, dignity and a quiet trace of hope."),
]

@dataclass
class Section:
    title: str
    text: str


def markdown_to_plain(text: str) -> str:
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    text = re.sub(r"!\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", text)
    text = re.sub(r"^\s{0,3}#{1,6}\s*", "", text, flags=re.M)
    text = re.sub(r"^\s*>\s?", "", text, flags=re.M)
    text = re.sub(r"^\s*[-*+]\s+", "", text, flags=re.M)
    text = text.replace("**", "").replace("__", "").replace("*", "")
    text = re.sub(r"(?m)^\s*[-—_]{3,}\s*$", "", text)
    paragraphs = []
    for part in re.split(r"\n\s*\n", text):
        clean = re.sub(r"\s+", " ", part).strip()
        if clean:
            paragraphs.append(clean)
    return "\n\n".join(paragraphs)


def load_book(path: Path) -> list[Section]:
    if not path.exists():
        raise FileNotFoundError(f"Nie znaleziono tekstu audiobooka: {path}")
    raw = path.read_text(encoding="utf-8")
    sections: list[Section] = []
    current_title: str | None = None
    current_lines: list[str] = []
    started = False

    for line in raw.splitlines():
        if line.startswith("## "):
            title = line[3:].strip()
            if title.lower().startswith("prolog"):
                started = True
            if not started:
                continue
            if current_title is not None:
                body = markdown_to_plain("\n".join(current_lines))
                if body:
                    sections.append(Section(current_title, body))
            current_title = title
            current_lines = []
        elif started and current_title is not None:
            current_lines.append(line)

    if current_title is not None:
        body = markdown_to_plain("\n".join(current_lines))
        if body:
            sections.append(Section(current_title, body))

    if not sections:
        raise ValueError("Nie udało się znaleźć rozdziałów od nagłówka Prolog.")
    return sections


def spoken_heading(title: str) -> str:
    match = re.match(r"^(\d+)\.\s*(.*)$", title)
    if match:
        number = int(match.group(1))
        ordinals = {
            1: "Rozdział pierwszy", 2: "Rozdział drugi",
            3: "Rozdział trzeci", 4: "Rozdział czwarty",
            5: "Rozdział piąty", 6: "Rozdział szósty",
            7: "Rozdział siódmy", 8: "Rozdział ósmy",
            9: "Rozdział dziewiąty", 10: "Rozdział dziesiąty",
            11: "Rozdział jedenasty", 12: "Rozdział dwunasty",
            13: "Rozdział trzynasty",
        }
        return f"{ordinals.get(number, 'Rozdział')} — {match.group(2)}."
    if title.lower().startswith("prolog"):
        return f"Prolog. {title.split('—', 1)[-1].strip()}."
    if title.lower().startswith("epilog"):
        return f"Epilog. {title.split('—', 1)[-1].strip()}."
    return title + "."


def split_long_sentence(sentence: str, limit: int) -> list[str]:
    words = sentence.split()
    output: list[str] = []
    current = ""
    for word in words:
        candidate = f"{current} {word}".strip()
        if current and len(candidate) > limit:
            output.append(current)
            current = word
        else:
            current = candidate
    if current:
        output.append(current)
    return output


def make_chunks(text: str, limit: int = 620) -> list[str]:
    chunks: list[str] = []
    current = ""
    for paragraph in text.split("\n\n"):
        sentences = re.split(r"(?<=[.!?…])\s+", paragraph.strip())
        for sentence in sentences:
            sentence = sentence.strip()
            if not sentence:
                continue
            units = split_long_sentence(sentence, limit) if len(sentence) > limit else [sentence]
            for unit in units:
                candidate = f"{current} {unit}".strip()
                if current and len(candidate) > limit:
                    chunks.append(current)
                    current = unit
                else:
                    current = candidate
        if current:
            chunks.append(current)
            current = ""
    if current:
        chunks.append(current)
    return chunks


def style_for(title: str) -> str:
    lowered = title.lower()
    for keys, instruction in STYLE_BY_KEY:
        if any(key in lowered for key in keys):
            return instruction
    return STYLE_DEFAULT


def as_float_audio(audio: object) -> np.ndarray:
    if hasattr(audio, "detach"):
        audio = audio.detach().cpu().numpy()
    result = np.asarray(audio, dtype=np.float32).squeeze()
    if result.ndim != 1:
        raise ValueError(f"Nieoczekiwany format wygenerowanego audio: {result.shape}")
    if not np.isfinite(result).all():
        raise ValueError("Model zwrócił audio zawierające NaN lub Infinity.")
    peak = float(np.max(np.abs(result))) if result.size else 0.0
    if peak > 1.0:
        result = result / peak * 0.98
    return result


def format_time(seconds: float) -> str:
    total = int(seconds)
    hours, remainder = divmod(total, 3600)
    minutes, secs = divmod(remainder, 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"


def export_mp3(wav_path: Path, mp3_path: Path, sample_rate: int) -> None:
    try:
        import imageio_ffmpeg
        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    except Exception as exc:
        raise RuntimeError("Brak imageio-ffmpeg. Uruchom: pip install imageio-ffmpeg") from exc

    command = [
        ffmpeg, "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(wav_path), "-vn", "-codec:a", "libmp3lame",
        "-b:a", "192k", "-ar", str(sample_rate), str(mp3_path),
    ]
    subprocess.run(command, check=True)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Otwarty agent lektorski Matki Ziemi oparty na VoxCPM2."
    )
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT,
                        help="Plik Markdown lub TXT do przeczytania.")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT,
                        help="Docelowy plik MP3.")
    parser.add_argument("--device", default="auto", choices=("auto", "cpu", "cuda", "cuda:0", "mps"),
                        help="Urządzenie obliczeniowe. auto wybiera GPU, jeśli jest dostępne.")
    parser.add_argument("--preview", action="store_true",
                        help="Wygeneruj tylko prolog jako próbkę głosu.")
    parser.add_argument("--new-voice", action="store_true",
                        help="Wygeneruj od nowa kobiecy głos referencyjny.")
    parser.add_argument("--reference-audio", type=Path, default=None,
                        help="Opcjonalne nagranie kobiecego głosu używane za zgodą właścicielki.")
    parser.add_argument("--seed", type=int, default=20261129)
    parser.add_argument("--steps", type=int, default=20,
                        help="Liczba kroków syntezy; 20 stawia jakość ponad szybkością.")
    parser.add_argument("--cfg", type=float, default=1.6,
                        help="Skala prowadzenia; niższa wartość jest zwykle stabilniejsza przy długim tekście.")
    parser.add_argument("--optimize", action="store_true",
                        help="Włącz torch.compile; opcjonalne, głównie dla zgodnego środowiska CUDA.")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    if not 4 <= args.steps <= 30:
        raise SystemExit("--steps musi mieścić się w zakresie 4–30.")
    if not 1.0 <= args.cfg <= 3.0:
        raise SystemExit("--cfg musi mieścić się w zakresie 1.0–3.0.")

    sections = load_book(args.input)
    if args.preview:
        sections = sections[:1]

    print("Ładowanie VoxCPM2. Przy pierwszym uruchomieniu model pobierze kilka GB wag.")
    try:
        from voxcpm import VoxCPM
        model = VoxCPM.from_pretrained(
            MODEL_ID,
            device=args.device,
            load_denoiser=False,
            optimize=args.optimize,
        )
    except Exception as exc:
        print(f"Nie udało się uruchomić VoxCPM2: {exc}", file=sys.stderr)
        print("Sprawdź Python 3.10–3.12, PyTorch 2.5+ i wolne miejsce na dysku.", file=sys.stderr)
        return 2

    sample_rate = int(model.tts_model.sample_rate)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    voice_reference = args.output.parent / "matka-ziemia-glos-referencyjny.wav"

    if args.reference_audio:
        if not args.reference_audio.exists():
            raise FileNotFoundError(f"Nie znaleziono pliku głosu referencyjnego: {args.reference_audio}")
        reference_path = args.reference_audio
        print(f"Używam przekazanego nagrania referencyjnego: {reference_path}")
    else:
        if args.new_voice or not voice_reference.exists():
            print("Projektowanie stałego kobiecego głosu po polsku…")
            ref_audio = model.generate(
                text=f"({VOICE_IDENTITY}){REFERENCE_TEXT}",
                cfg_value=2.0,
                inference_timesteps=max(args.steps, 16),
                seed=args.seed,
                normalize=True,
                retry_badcase=True,
            )
            sf.write(voice_reference, as_float_audio(ref_audio), sample_rate)
        reference_path = voice_reference
        print(f"Ten sam głos będzie używany w każdym rozdziale: {reference_path}")

    audio_parts: list[np.ndarray] = []
    chapter_marks: list[str] = []
    total_samples = 0
    chunk_count = sum(len(make_chunks(section.text, 620)) for section in sections)
    progress = tqdm(total=chunk_count, desc="Czytanie", unit="fragment")

    for section_index, section in enumerate(sections):
        chapter_marks.append(f"{section.title}\t{format_time(total_samples / sample_rate)}")
        chunks = make_chunks(section.text, 620)
        instruction = style_for(section.title)

        # Nazwa rozdziału jest czytana jako część opowieści, nie jako metadane.
        if chunks:
            chunks[0] = f"{spoken_heading(section.title)} {chunks[0]}"

        for chunk_index, chunk in enumerate(chunks):
            guided_text = f"({instruction}){chunk}"
            generated = model.generate(
                text=guided_text,
                reference_wav_path=str(reference_path),
                cfg_value=args.cfg,
                inference_timesteps=args.steps,
                seed=args.seed + (section_index * 100) + chunk_index + 1,
                normalize=True,
                retry_badcase=True,
            )
            segment = as_float_audio(generated)
            if segment.size == 0:
                raise RuntimeError(f"Pusty fragment audio: {section.title}")
            audio_parts.append(segment)
            total_samples += len(segment)

            is_last_chunk = chunk_index == len(chunks) - 1
            is_last_section = section_index == len(sections) - 1
            pause_seconds = 1.45 if is_last_chunk and not is_last_section else 0.38
            silence = np.zeros(int(sample_rate * pause_seconds), dtype=np.float32)
            audio_parts.append(silence)
            total_samples += len(silence)
            progress.update(1)

    progress.close()
    if not audio_parts:
        raise RuntimeError("Model nie wygenerował żadnego dźwięku.")

    combined = np.concatenate(audio_parts)
    with tempfile.NamedTemporaryFile(prefix="matka_ziemia_", suffix=".wav",
                                     dir=args.output.parent, delete=False) as tmp:
        temp_wav = Path(tmp.name)

    try:
        sf.write(temp_wav, combined, sample_rate, subtype="PCM_16")
        export_mp3(temp_wav, args.output, sample_rate)
    finally:
        temp_wav.unlink(missing_ok=True)

    timecodes = args.output.with_suffix(".txt")
    timecodes.write_text("\n".join(chapter_marks) + "\n", encoding="utf-8")

    duration = len(combined) / sample_rate
    print("")
    print("Gotowe.")
    print(f"MP3: {args.output}")
    print(f"Rozdziały: {timecodes}")
    print(f"Czas nagrania: {format_time(duration)}")
    print("Uwaga: to synteza AI. Przed publikacją odsłuchaj całość i sprawdź wymowę.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
