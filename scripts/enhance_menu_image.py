"""
Forkie's Full Menu — Print-Grade Image Restoration & 3x Super-Scaling
Cleans JPEG compression artifacts from the 480x684 original, upscales 3x to 1440x2052
with FFmpeg NLMeans + Lanczos + Contrast Adaptive Sharpening (CAS), then applies
ink-depth & chroma-4:4:4 tonal polishing while keeping 100% of original artwork & prices intact.
"""

from pathlib import Path
import subprocess
import numpy as np
from PIL import Image, ImageEnhance

PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC = PROJECT_DIR / "public" / "assets" / "images" / "forkies-full-menu.jpg"
SCRATCH = PROJECT_DIR / "scripts" / "tmp"
OUT_MENU = PROJECT_DIR / "public" / "assets" / "images" / "forkies-full-menu.jpg"
TMP_PNG = SCRATCH / "menu_ffmpeg_stage.png"

SCRATCH.mkdir(parents=True, exist_ok=True)


def run_ffmpeg_stage() -> None:
    # Stage 1: gentle JPEG de-ringing -> 3x Lanczos upscale -> Contrast Adaptive Sharpening (CAS) -> subtle luma crispness
    vf = (
        "nlmeans=s=1.8:p=5:r=9,"
        "scale=1440:2052:flags=lanczos+accurate_rnd+full_chroma_int,"
        "cas=strength=0.68,"
        "unsharp=5:5:0.48:5:5:0.0"
    )
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(SRC),
        "-vf",
        vf,
        "-frames:v",
        "1",
        str(TMP_PNG),
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.decode(errors="ignore"))


def run_tonal_polish() -> None:
    img = Image.open(TMP_PNG).convert("RGB")
    arr = np.asarray(img, dtype=np.float32) / 255.0

    # Gentle ink & highlight cleanup:
    # - Deepen mid-dark ink pixels slightly for crisp readability on menu cards
    # - Keep bright card paper spotless without blowing out warm cream background
    luma = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]

    # Smooth S-curve contrast lift (subtle, preserves anti-aliasing)
    # Darkens shadows/text slightly and brightens near-white paper slightly
    curved = np.where(
        arr < 0.5,
        0.5 * np.power(np.clip(arr * 2.0, 0.0, 1.0), 1.09),
        1.0 - 0.5 * np.power(np.clip((1.0 - arr) * 2.0, 0.0, 1.0), 1.08),
    )

    # Extra clean de-haze only on very bright near-white menu card interiors (luma > 0.93)
    paper_mask = np.clip((luma - 0.92) / 0.06, 0.0, 1.0)[..., None]
    cleaned = curved * (1.0 - paper_mask * 0.35) + np.clip(curved * 1.03, 0.0, 1.0) * (
        paper_mask * 0.35
    )

    polished = Image.fromarray(np.clip(cleaned * 255.0, 0, 255).astype(np.uint8))
    polished = ImageEnhance.Color(polished).enhance(1.10)
    polished = ImageEnhance.Sharpness(polished).enhance(1.18)

    # Save with 4:4:4 chroma subsampling (subsampling=0) so crimson/brown menu text has zero chroma smear
    polished.save(OUT_MENU, format="JPEG", quality=95, subsampling=0, optimize=True)

    # Also save a side-by-side zoomed crop (Original 3x nearest vs Enhanced) to verify legibility
    orig = Image.open(SRC).convert("RGB").resize(polished.size, Image.Resampling.BILINEAR)
    # Crop Signature Steaks + Burgers & Sandwiches middle-upper area for crystal-clear inspection
    crop_box = (40, 130, 960, 1180)
    c_orig = orig.crop(crop_box)
    c_enh = polished.crop(crop_box)
    compare = Image.new("RGB", (c_orig.width * 2 + 20, c_orig.height), (20, 17, 15))
    compare.paste(c_orig, (0, 0))
    compare.paste(c_enh, (c_orig.width + 20, 0))
    compare.save(SCRATCH / "menu_enhance_compare.png")
    print(f"Enhanced menu saved: {OUT_MENU} ({polished.size[0]}x{polished.size[1]}, {OUT_MENU.stat().st_size:,} bytes)")


if __name__ == "__main__":
    run_ffmpeg_stage()
    run_tonal_polish()
