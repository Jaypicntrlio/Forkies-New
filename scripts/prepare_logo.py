"""
Clean & upscale the uploaded Forkie's circular logo screenshot:
1. Detects exact circle center & radius of the white emblem.
2. Removes the green Facebook online-status dot & dark ring on the bottom-right
   by mirror-cloning the symmetric bottom-left wreath/border rim cleanly.
3. Cuts out onto a clean anti-aliased transparent RGBA PNG (512x512) + 64x64 favicon.
"""

from pathlib import Path
import subprocess
import numpy as np
from PIL import Image, ImageFilter

PROJECT_DIR = Path(__file__).resolve().parent.parent
SRC = PROJECT_DIR / "public" / "assets" / "images" / "forkies-logo.png"
SCRATCH = PROJECT_DIR / "scripts" / "tmp"
OUT_LOGO = PROJECT_DIR / "public" / "assets" / "images" / "forkies-logo.png"
OUT_FAVICON = PROJECT_DIR / "public" / "favicon.png"


def main() -> None:
    img = Image.open(SRC).convert("RGB")
    arr = np.asarray(img, dtype=np.float32)
    h, w, _ = arr.shape

    # Locate the white circular badge (bright pixels, excluding the green status dot and right-side UI edge)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_white_badge = (r > 215) & (g > 215) & (b > 215) & (np.arange(w)[None, :] < w - 12)
    ys, xs = np.where(is_white_badge)
    x_min, x_max = xs.min(), xs.max()
    y_min, y_max = ys.min(), ys.max()

    cx = 0.5 * (x_min + x_max)
    cy = 0.5 * (y_min + y_max)
    radius = 0.5 * max(x_max - x_min, y_max - y_min)
    print(f"Detected badge center=({cx:.2f}, {cy:.2f}), radius={radius:.2f}")

    # Detect the bright green Facebook active-status dot in the lower-right quadrant
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    is_green_dot = (
        (g > 130)
        & (g - r > 35)
        & (g - b > 35)
        & (xx > cx + radius * 0.25)
        & (yy > cy + radius * 0.25)
    )
    gys, gxs = np.where(is_green_dot)
    if len(gxs) > 0:
        gcx = 0.5 * (gxs.min() + gxs.max())
        gcy = 0.5 * (gys.min() + gys.max())
        gr = 0.5 * max(gxs.max() - gxs.min(), gys.max() - gys.min()) + 4.2
        print(f"Detected green status dot center=({gcx:.2f}, {gcy:.2f}), erase_r={gr:.2f}")

        # Smooth mask covering the green dot + its full dark ring, clamped safely right below the 'S'
        dist_dot = np.sqrt((xx - gcx) ** 2 + (yy - gcy) ** 2)
        dot_mask = np.clip((gr + 1.2 - dist_dot) / 2.0, 0.0, 1.0)
        text_safe_y = cy + radius * 0.45
        y_gate = np.clip((yy - text_safe_y) / 1.8, 0.0, 1.0)
        dot_mask = (dot_mask * y_gate)[..., None]

        # Mirror-clone pixels horizontally from the symmetrical bottom-left arc around cx
        cleaned = arr.copy()
        for y in range(max(0, int(gcy - gr - 3)), min(h, int(gcy + gr + 4))):
            for x in range(max(0, int(gcx - gr - 3)), min(w, int(gcx + gr + 4))):
                m = float(dot_mask[y, x, 0])
                if m > 0.0:
                    mx = int(round(2.0 * cx - x))
                    if 0 <= mx < w:
                        cleaned[y, x] = arr[y, x] * (1.0 - m) + arr[y, mx] * m
    else:
        cleaned = arr.copy()

    # Crop tight square centered on (cx, cy) with tiny 2px transparent padding
    pad = 2.5
    half = radius + pad
    # Sample cleanly onto a centered square canvas via Pillow affine crop
    cleaned_img = Image.fromarray(np.clip(cleaned, 0, 255).astype(np.uint8))
    box = (cx - half, cy - half, cx + half, cy + half)
    square_rgb = cleaned_img.resize((512, 512), resample=Image.Resampling.LANCZOS, box=box)

    # Save temp RGB and run FFmpeg Contrast Adaptive Sharpening (CAS) for crisp lines
    tmp_in = SCRATCH / "logo_sq_in.png"
    tmp_out = SCRATCH / "logo_sq_cas.png"
    square_rgb.save(tmp_in)

    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(tmp_in),
        "-vf",
        "cas=strength=0.55,unsharp=5:5:0.35:5:5:0.0",
        "-frames:v",
        "1",
        str(tmp_out),
    ]
    res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if res.returncode != 0:
        raise RuntimeError(res.stderr.decode(errors="ignore"))

    sharp_rgb = Image.open(tmp_out).convert("RGBA")

    # Apply razor-clean anti-aliased circular transparency mask matching the exact badge rim
    s = 512
    my, mx = np.mgrid[0:s, 0:s].astype(np.float32)
    dist = np.sqrt((mx - (s - 1) / 2.0) ** 2 + (my - (s - 1) / 2.0) ** 2)
    # Cleanly trim outer 1px dark screenshot fringe so the badge edge is spotless white on dark navbars
    mask_r = (radius / half) * (s * 0.5) - 4.0
    alpha = np.clip((mask_r + 1.2 - dist) / 2.4, 0.0, 1.0)
    alpha_img = Image.fromarray((alpha * 255.0).astype(np.uint8), mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=0.4))

    sharp_rgb.putalpha(alpha_img)
    sharp_rgb.save(OUT_LOGO, optimize=True)

    # Save 64x64 favicon
    fav = sharp_rgb.resize((64, 64), Image.Resampling.LANCZOS)
    fav.save(OUT_FAVICON, optimize=True)
    print(f"Saved clean transparent logo: {OUT_LOGO} & favicon: {OUT_FAVICON}")


if __name__ == "__main__":
    main()
