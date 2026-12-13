"""
Prepare the actual Forkie's Batangas City storefront photo for the Visit Footer:
1. Detects & cleanly removes the floating Street View red pin/label over the uniform vertical teal slats
   by vertically cloning the identical slat columns directly below.
2. Crops cleanly to frame the real Forkie's storefront + yellow 'NOW OPEN 043 984 7859' banner,
   trimming out the bottom-left Street View minimap, bottom car roof, and far-right neighbor pillar.
3. Upscales and applies subtle dark-editorial contrast/sharpening via FFmpeg CAS.
"""

from pathlib import Path
import subprocess
import numpy as np
from PIL import Image, ImageEnhance

PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC = PROJECT_DIR / "public" / "assets" / "images" / "balagtas-diner-night.jpg"
SCRATCH = PROJECT_DIR / "scripts" / "tmp"
OUT = PROJECT_DIR / "public" / "assets" / "images" / "balagtas-diner-night.jpg"


def main() -> None:
    img = Image.open(SRC).convert("RGB")
    arr = np.asarray(img, dtype=np.float32)
    h, w, _ = arr.shape

    # 1. Detect the red Google Maps pin in the center of the storefront
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_red_pin = (
        (r > 180)
        & (r - g > 85)
        & (r - b > 85)
        & (np.arange(w)[None, :] > 380)
        & (np.arange(w)[None, :] < 520)
        & (np.arange(h)[:, None] > 240)
        & (np.arange(h)[:, None] < 350)
    )
    rys, rxs = np.where(is_red_pin)
    cleaned = arr.copy()
    if len(rxs) > 0:
        px0, px1 = int(rxs.min()), int(rxs.max())
        py0, py1 = int(rys.min()), int(rys.max())
        print(f"Found Street View red pin box: x=[{px0}..{px1}], y=[{py0}..{py1}]")

        # Box covering both the white "Forkie's Batangas City" label pill and the red pin teardrop
        label_x0 = max(0, px0 - 38)
        label_x1 = min(w, px1 + 38)
        label_y0 = max(0, py0 - 20)
        label_y1 = min(h, py1 + 10)

        # Find exact horizontal slat periodicity right below the sign / beside the pin using L1 match
        ref_y0, ref_y1 = label_y1 + 2, min(h, label_y1 + 18)
        target_strip = arr[ref_y0:ref_y1, label_x0:label_x1]
        best_shift = 56
        best_err = 1e18
        for shift in range(44, 110):
            cand = arr[ref_y0:ref_y1, label_x0 - shift : label_x1 - shift]
            err = float(np.mean(np.abs(cand - target_strip)))
            if err < best_err:
                best_err = err
                best_shift = shift
        print(f"Matched exact horizontal teal-slat shift: -{best_shift}px (err={best_err:.2f})")

        # Clone horizontally from the identical plain-wall + teal-slat bay to the left!
        patch = arr[label_y0:label_y1, label_x0 - best_shift : label_x1 - best_shift]

        box_h = label_y1 - label_y0
        box_w = label_x1 - label_x0
        yy, xx = np.mgrid[0:box_h, 0:box_w].astype(np.float32)
        fx = np.minimum(xx / 4.0, (box_w - 1 - xx) / 4.0)
        fy = np.minimum(yy / 4.0, (box_h - 1 - yy) / 4.0)
        feather = np.clip(np.minimum(fx, fy), 0.0, 1.0)[..., None]

        cleaned[label_y0:label_y1, label_x0:label_x1] = (
            cleaned[label_y0:label_y1, label_x0:label_x1] * (1.0 - feather)
            + patch * feather
        )

    # 2. Clean panoramic storefront crop:
    # Excludes bottom-left Street View minimap, bottom car roof (y > 508), overhead dense powerline edge (y < 95),
    # and the bulky white neighbor pillar on far right (x > 875), keeping the real FORKIE'S facade front and center!
    crop_box = (32, 92, 875, 514)  # 843 x 422 (exact 2:1 cinematic banner)
    cropped = Image.fromarray(np.clip(cleaned, 0, 255).astype(np.uint8)).crop(crop_box)

    tmp_in = SCRATCH / "storefront_crop.png"
    tmp_out = SCRATCH / "storefront_upscaled.png"
    cropped.save(tmp_in)

    # 3. Upscale cleanly to 1520x760 + Contrast Adaptive Sharpening + gentle filmic warm/dark editorial grade
    vf = (
        "nlmeans=s=1.4:p=5:r=7,"
        "scale=1520:760:flags=lanczos+accurate_rnd+full_chroma_int,"
        "cas=strength=0.45,"
        "eq=contrast=1.06:brightness=-0.03:saturation=1.08"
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
    final_img = ImageEnhance.Sharpness(final_img).enhance(1.08)
    final_img.save(OUT, format="JPEG", quality=94, subsampling=0, optimize=True)
    print(f"Saved real Forkie's storefront banner: {OUT} ({final_img.size[0]}x{final_img.size[1]})")


if __name__ == "__main__":
    main()
