"""
Prepare the uploaded Angus Beef Ribeye Steak photo cleanly for the website's
beef/steak display slots (without touching any video/animation files):
- Crops tightly around the plated steak, melting butter, roasted garlic, fries & gravy
  so the cut-off flyer text at the top/left and right black strip are completely removed.
- Upscales smoothly to 1280x960 (4:3) with FFmpeg Lanczos + gentle CAS sharpening & warm editorial finish.
"""

from pathlib import Path
import subprocess
from PIL import Image, ImageEnhance

PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC = PROJECT_DIR / "public" / "assets" / "images" / "angus-ribeye-steak.jpg"
SCRATCH = PROJECT_DIR / "scripts" / "tmp"
OUT = PROJECT_DIR / "public" / "assets" / "images" / "angus-ribeye-steak.jpg"


def main() -> None:
    img = Image.open(SRC).convert("RGB")
    w, h = img.size
    print(f"Source ribeye photo size: {w}x{h}")

    # Clean 4:3 food-only crop excluding top flyer headline/badge (y < 0.215),
    # left flyer bullets (x < 0.088), and far-right black margin (x > 0.942).
    x0 = int(w * 0.092)
    y0 = int(h * 0.212)
    x1 = int(w * 0.940)
    y1 = int(h * 0.995)

    # Adjust slightly to clean 4:3 ratio anchored on the steak plate
    cw = x1 - x0
    ch = y1 - y0
    target_ar = 4.0 / 3.0
    cur_ar = cw / ch
    if cur_ar > target_ar:
        new_w = int(ch * target_ar)
        # Keep right side (the steak!) prioritized and trim a bit from the left
        x0 = x1 - new_w
    else:
        new_h = int(cw / target_ar)
        y0 = y1 - new_h

    print(f"Crop box: ({x0}, {y0}, {x1}, {y1}) -> {x1 - x0}x{y1 - y0}")
    cropped = img.crop((x0, y0, x1, y1))

    tmp_in = SCRATCH / "ribeye_crop.png"
    tmp_out = SCRATCH / "ribeye_enhanced.png"
    cropped.save(tmp_in)

    vf = (
        "nlmeans=s=1.4:p=5:r=7,"
        "scale=1280:960:flags=lanczos+accurate_rnd+full_chroma_int,"
        "cas=strength=0.45,"
        "eq=contrast=1.05:saturation=1.06,"
        "vignette=PI/6"
    )
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(tmp_in),
        "-vf",
        vf,
        "-frames:v",
        "1",
        str(tmp_out),
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.decode(errors="ignore"))

    final_img = Image.open(tmp_out).convert("RGB")
    final_img = ImageEnhance.Sharpness(final_img).enhance(1.06)
    final_img.save(OUT, format="JPEG", quality=94, subsampling=0, optimize=True)
    print(f"Saved clean ribeye photo: {OUT} ({final_img.size[0]}x{final_img.size[1]})")


if __name__ == "__main__":
    main()
