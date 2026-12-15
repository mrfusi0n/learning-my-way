"""
Makes the spoken directions for Shape order, once, ahead of time.

The app stitches these clips together: "Tap these in order:", then one clip per
shape. Each shape has two forms, one for the middle of the list and one, with a
falling tone, for the end. Rerun this only if the wording or the shapes change.

Needs Python 3.12 (Kokoro's dependencies don't support newer versions yet) and
ffmpeg on the PATH:

    py -3.12 -m venv .venv-clips
    .venv-clips/Scripts/python -m pip install kokoro soundfile
    .venv-clips/Scripts/python scripts/make_clips.py

The first run downloads the Kokoro model (about 330 MB) from Hugging Face.
"""

import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

# Keep in step with src/components/shapes.tsx.
SHAPES = ["circle", "triangle", "square", "cross", "diamond", "half circle", "star", "arch"]
VOICE = "af_heart"
SPEED = 0.9
RATE = 24_000
OUT = Path(__file__).resolve().parent.parent / "public" / "audio"

pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")


def say(text: str) -> np.ndarray:
    """Speaks the text and trims the silence at each end."""
    audio = np.concatenate([a.numpy() for _, _, a in pipeline(text, voice=VOICE, speed=SPEED)])
    loud = np.where(np.abs(audio) > 0.01)[0]
    pad = int(0.02 * RATE)
    return audio[max(loud[0] - pad, 0) : loud[-1] + pad]


def save(name: str, audio: np.ndarray) -> None:
    with tempfile.TemporaryDirectory() as folder:
        wav = Path(folder) / "clip.wav"
        sf.write(wav, audio, RATE)
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-b:a", "48k", OUT / f"{name}.mp3"],
            check=True,
        )


def slug(shape: str) -> str:
    return shape.replace(" ", "-")


OUT.mkdir(parents=True, exist_ok=True)
save("intro", say("Tap these in order:"))
save("check", say("This is how the directions will sound."))
for shape in SHAPES:
    save(f"item-{slug(shape)}", say(f"{shape.capitalize()},"))
    save(f"last-{slug(shape)}", say(f"{shape.capitalize()}."))
print(f"Saved {2 + 2 * len(SHAPES)} clips to {OUT}")
