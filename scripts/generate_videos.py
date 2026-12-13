"""
Forkie's Batangas City — Step 4 Media & Video Production Pipeline
Copies/optimizes agent-generated culinary stills and synthesizes two seamless,
web-ready looping videos (.mp4 H.264 + .webm VP9 + .jpg posters) via Python + FFmpeg.
"""

from pathlib import Path
import math
import shutil
import subprocess
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ARTIFACT_DIR = Path(__file__).resolve().parent.parent / "assets-source"
PROJECT_DIR = Path(__file__).resolve().parent.parent
IMG_DIR = PROJECT_DIR / "public" / "assets" / "images"
VID_DIR = PROJECT_DIR / "public" / "assets" / "videos"

IMG_DIR.mkdir(parents=True, exist_ok=True)
VID_DIR.mkdir(parents=True, exist_ok=True)

IMAGE_MAP = {
    "hero-angus-burger.jpg": "forkies_angus_cheese_burger_hero_1797107296113.jpg",
    "craft-heavy-pan-sear.jpg": "angus_burger_cast_iron_sear_v2_1797107320399.jpg",
    "wings-honey-sriracha.jpg": "honey_sriracha_wings_six_1797107327011.jpg",
    "wings-salted-egg-garlic.jpg": "salted_egg_garlic_parmesan_wings_1797107301674.jpg",
    "burrito-angus-cut.jpg": "angus_beef_burrito_editorial_1797107317784.jpg",
    "rice-meal-chicken-strips.jpg": "lemon_pepper_chicken_strips_1797107319336.jpg",
}


def prepare_images() -> None:
    print("[1/3] Preparing bespoke studio images...")
    for dst_name, src_name in IMAGE_MAP.items():
        src = ARTIFACT_DIR / src_name
        dst = IMG_DIR / dst_name
        if not src.exists():
            raise FileNotFoundError(f"Missing generated source image: {src}")
        shutil.copy2(src, dst)
        print(f"  -> Copied {dst_name}")

    # Extract & upscale the late-night FORKIE'S Balagtas storefront panel
    # from the Step 1 vertical storyboard (756x1344)
    storyboard = Image.open(
        ARTIFACT_DIR / "02_page_flow_storyboard_final_1797107231208.jpg"
    ).convert("RGB")
    w, h = storyboard.size
    # Storefront photo spans approximately y=86.1%..92.4%, x=26.1%..73.9%
    crop_box = (
        int(w * 0.262),
        int(h * 0.862),
        int(w * 0.738),
        int(h * 0.923),
    )
    storefront = storyboard.crop(crop_box)
    # Upscale smoothly to widescreen banner resolution and subtly sharpen + warm grade
    storefront = storefront.resize((1280, 460), Image.Resampling.LANCZOS)
    storefront = storefront.filter(ImageFilter.UnsharpMask(radius=1.4, percent=120, threshold=3))
    storefront = ImageEnhance.Contrast(storefront).enhance(1.06)
    storefront.save(IMG_DIR / "balagtas-diner-night.jpg", quality=92, optimize=True)
    print("  -> Extracted & enhanced balagtas-diner-night.jpg")


def run_ffmpeg_raw_pipe(
    out_mp4: Path,
    out_webm: Path,
    width: int,
    height: int,
    fps: int,
    frame_generator,
) -> None:
    # Write high-quality H.264 MP4 first from raw RGB24 stdin pipe
    cmd_mp4 = [
        "ffmpeg",
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-pix_fmt",
        "rgb24",
        "-s",
        f"{width}x{height}",
        "-r",
        str(fps),
        "-i",
        "-",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "21",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        "-an",
        str(out_mp4),
    ]
    proc = subprocess.Popen(
        cmd_mp4, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE
    )
    assert proc.stdin is not None
    for frame in frame_generator:
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    _, err = proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg MP4 encoding failed:\n{err.decode(errors='ignore')}")

    # Transcode clean VP9 WebM twin for browser compatibility
    cmd_webm = [
        "ffmpeg",
        "-y",
        "-i",
        str(out_mp4),
        "-c:v",
        "libvpx-vp9",
        "-b:v",
        "0",
        "-crf",
        "32",
        "-deadline",
        "good",
        "-cpu-used",
        "4",
        "-row-mt",
        "1",
        "-an",
        str(out_webm),
    ]
    res = subprocess.run(cmd_webm, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    if res.returncode != 0:
        raise RuntimeError(
            f"FFmpeg WebM transcode failed:\n{res.stderr.decode(errors='ignore')}"
        )


def generate_hero_ambient_video() -> None:
    print("[2/3] Synthesizing hero-ambient-embers (.mp4 + .webm, 1280x720, 8s loop)...")
    W, H, FPS, DUR = 1280, 720, 30, 8
    N = FPS * DUR

    rng = np.random.default_rng(42)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn = xx / W
    yn = yy / H

    # Base obsidian canvas (#0B0908)
    base_rgb = np.array([11.0, 9.0, 8.0], dtype=np.float32)

    # Radial glow field centered behind the right-hand hero burger object
    dx = (xn - 0.72) * (W / H)
    dy = yn - 0.50
    dist_sq = dx * dx + dy * dy
    glow_field = np.exp(-dist_sq / 0.24)
    secondary_glow = np.exp(-(((xn - 0.22) * (W / H)) ** 2 + (yn - 0.85) ** 2) / 0.35)

    # 52 floating periodic ember sparks (exact integer cycles over 8s => seamless loop!)
    num_sparks = 52
    spark_x0 = rng.uniform(0.18, 0.98, num_sparks)
    spark_y0 = rng.uniform(0.0, 1.0, num_sparks)
    spark_speed_y = rng.choice([1.0, 2.0], size=num_sparks, p=[0.7, 0.3])  # wraps exactly 1 or 2 times
    spark_amp_x = rng.uniform(0.008, 0.032, num_sparks)
    spark_freq_x = rng.choice([1.0, 2.0, 3.0], size=num_sparks)
    spark_phase = rng.uniform(0.0, 2 * math.pi, num_sparks)
    spark_radius = rng.uniform(1.8, 5.4, num_sparks)
    spark_bright = rng.uniform(0.45, 1.0, num_sparks)
    # Mix ember orange (#E85D2A) and molten cheddar (#F2B84B)
    spark_colors = np.zeros((num_sparks, 3), dtype=np.float32)
    for i in range(num_sparks):
        mix = rng.uniform(0.0, 1.0)
        spark_colors[i] = np.array([
            232 * (1 - mix) + 255 * mix,
            93 * (1 - mix) + 190 * mix,
            42 * (1 - mix) + 75 * mix,
        ])

    poster_saved = False

    def frames():
        nonlocal poster_saved
        for f in range(N):
            t = f / N  # [0, 1)
            theta = 2.0 * math.pi * t

            # Gentle breathing spotlight intensity
            pulse = 1.0 + 0.14 * math.sin(theta) + 0.06 * math.cos(2.0 * theta)
            frame = np.empty((H, W, 3), dtype=np.float32)
            frame[:, :, 0] = base_rgb[0] + glow_field * (68.0 * pulse) + secondary_glow * 14.0
            frame[:, :, 1] = base_rgb[1] + glow_field * (24.0 * pulse) + secondary_glow * 6.0
            frame[:, :, 2] = base_rgb[2] + glow_field * (9.0 * pulse) + secondary_glow * 3.0

            # Draw glowing embers using tight local bounding boxes (fast & crisp!)
            for i in range(num_sparks):
                cy_norm = (spark_y0[i] - spark_speed_y[i] * t) % 1.0
                cx_norm = spark_x0[i] + spark_amp_x[i] * math.sin(
                    spark_freq_x[i] * theta + spark_phase[i]
                )
                # Fade softly near top and bottom edges so wrap is invisible
                edge_fade = math.sin(math.pi * cy_norm) ** 0.75
                twinkle = 0.65 + 0.35 * math.sin(2.0 * theta + spark_phase[i] * 2.0)
                alpha = spark_bright[i] * edge_fade * twinkle

                cx = int(cx_norm * W)
                cy = int(cy_norm * H)
                r = spark_radius[i]
                pad = int(r * 4.0) + 2

                x0, x1 = max(0, cx - pad), min(W, cx + pad + 1)
                y0, y1 = max(0, cy - pad), min(H, cy + pad + 1)
                if x0 >= x1 or y0 >= y1:
                    continue

                lx = xx[y0:y1, x0:x1] - cx_norm * W
                ly = yy[y0:y1, x0:x1] - cy_norm * H
                r2 = lx * lx + ly * ly
                # Core + warm bokeh halo
                spot = (
                    np.exp(-r2 / (2.0 * (r * 0.65) ** 2)) * 0.95
                    + np.exp(-r2 / (2.0 * (r * 2.0) ** 2)) * 0.28
                ) * alpha

                frame[y0:y1, x0:x1, 0] += spot * spark_colors[i, 0]
                frame[y0:y1, x0:x1, 1] += spot * spark_colors[i, 1]
                frame[y0:y1, x0:x1, 2] += spot * spark_colors[i, 2]

            out = np.clip(frame, 0, 255).astype(np.uint8)
            if not poster_saved and f == 15:
                Image.fromarray(out).save(
                    VID_DIR / "hero-ambient-poster.jpg", quality=88
                )
                poster_saved = True
            yield out

    run_ffmpeg_raw_pipe(
        VID_DIR / "hero-ambient-embers.mp4",
        VID_DIR / "hero-ambient-embers.webm",
        W,
        H,
        FPS,
        frames(),
    )
    print("  -> Rendered hero-ambient-embers.mp4 & .webm")


def sample_ken_burns(
    img: Image.Image,
    out_w: int,
    out_h: int,
    progress: float,
    zoom_start: float,
    zoom_end: float,
    pan_x_start: float,
    pan_x_end: float,
    pan_y_start: float,
    pan_y_end: float,
) -> np.ndarray:
    """Sub-pixel smooth floating-point crop + Lanczos resize for cinema-smooth Ken Burns motion."""
    # Smooth ease-in-out
    eased = 0.5 - 0.5 * math.cos(math.pi * progress)
    zoom = zoom_start + (zoom_end - zoom_start) * eased
    px = pan_x_start + (pan_x_end - pan_x_start) * eased
    py = pan_y_start + (pan_y_end - pan_y_start) * eased

    iw, ih = img.size
    target_ar = out_w / out_h
    src_ar = iw / ih

    if src_ar > target_ar:
        base_h = float(ih)
        base_w = base_h * target_ar
    else:
        base_w = float(iw)
        base_h = base_w / target_ar

    cw = base_w / zoom
    ch = base_h / zoom

    max_dx = max(0.0, (iw - cw) * 0.5)
    max_dy = max(0.0, (ih - ch) * 0.5)

    cx = iw * 0.5 + px * max_dx
    cy = ih * 0.5 + py * max_dy

    box = (cx - cw * 0.5, cy - ch * 0.5, cx + cw * 0.5, cy + ch * 0.5)
    cropped = img.resize((out_w, out_h), resample=Image.Resampling.BICUBIC, box=box)
    return np.asarray(cropped, dtype=np.float32)


def generate_sizzle_reel_video() -> None:
    print("[3/3] Synthesizing forkies-sizzle-reel (.mp4 + .webm, 1280x720, 12s seamless loop)...")
    # 1280x720 @ 30fps keeps file size crisp & snappy (~3 MB) with velvety 30fps smoothness
    W, H, FPS = 1280, 720, 30
    SHOT_DUR = 3.0  # 4 shots x 3.0s = 12.0s seamless loop
    FADE_FRAMES = 18  # 0.6s cosine cross-dissolve between every shot & across loop seam
    SHOT_FRAMES = int(SHOT_DUR * FPS)
    TOTAL_FRAMES = SHOT_FRAMES * 4

    shots_cfg = [
        (
            IMG_DIR / "angus-ribeye-steak.jpg",
            1.06, 1.24, -0.18, 0.22, 0.14, -0.06,
        ),
        (
            IMG_DIR / "hero-angus-burger.jpg",
            1.14, 1.32, 0.0, 0.0, 0.12, -0.14,
        ),
        (
            IMG_DIR / "wings-honey-sriracha.jpg",
            1.08, 1.24, -0.30, 0.28, -0.12, 0.12,
        ),
        (
            IMG_DIR / "burrito-angus-cut.jpg",
            1.06, 1.22, 0.25, -0.22, 0.15, -0.10,
        ),
    ]
    loaded_imgs = [Image.open(cfg[0]).convert("RGB") for cfg in shots_cfg]

    # Soft cinematic warm vignette mask
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn = (xx / W - 0.5) * 2.0
    yn = (yy / H - 0.5) * 2.0
    vignette = np.clip(1.06 - 0.34 * (xn * xn + yn * yn), 0.52, 1.0)[..., None]

    # Subtle drifting ember sparks across the reel (periodic over TOTAL_FRAMES)
    rng = np.random.default_rng(108)
    n_embers = 24
    ex0 = rng.uniform(0.05, 0.95, n_embers)
    ey0 = rng.uniform(0.0, 1.0, n_embers)
    espd = rng.choice([1.0, 2.0], size=n_embers)
    ephase = rng.uniform(0.0, 2 * math.pi, n_embers)
    erad = rng.uniform(1.6, 3.8, n_embers)

    poster_saved = False

    def render_shot_frame(shot_idx: int, local_progress: float) -> np.ndarray:
        _, zs, ze, pxs, pxe, pys, pye = shots_cfg[shot_idx]
        p = max(0.0, min(1.0, local_progress))
        return sample_ken_burns(loaded_imgs[shot_idx], W, H, p, zs, ze, pxs, pxe, pys, pye)

    def frames():
        nonlocal poster_saved
        for f in range(TOTAL_FRAMES):
            shot_idx = f // SHOT_FRAMES
            local_f = f % SHOT_FRAMES
            # Extend motion slightly across fade window so clips never stall during dissolve
            progress = local_f / float(SHOT_FRAMES)
            cur = render_shot_frame(shot_idx, progress)

            # Seamless cosine cross-dissolve into next shot during the last FADE_FRAMES of each shot
            rem = SHOT_FRAMES - local_f
            if rem <= FADE_FRAMES:
                next_idx = (shot_idx + 1) % 4
                blend_t = (FADE_FRAMES - rem + 1) / float(FADE_FRAMES + 1)
                alpha = 0.5 - 0.5 * math.cos(math.pi * blend_t)
                nxt = render_shot_frame(next_idx, blend_t * 0.08)
                cur = cur * (1.0 - alpha) + nxt * alpha

            # Apply warm cinema vignette + subtle ember highlight lift
            frame = cur * vignette

            # Subtle drifting ember sparks
            t_glob = f / float(TOTAL_FRAMES)
            theta = 2.0 * math.pi * t_glob
            for i in range(n_embers):
                cyn = (ey0[i] - espd[i] * t_glob) % 1.0
                cxn = ex0[i] + 0.02 * math.sin(2.0 * theta + ephase[i])
                efade = math.sin(math.pi * cyn) ** 0.8
                cx, cy = int(cxn * W), int(cyn * H)
                r = erad[i]
                pad = int(r * 3.0) + 1
                x0, x1 = max(0, cx - pad), min(W, cx + pad + 1)
                y0, y1 = max(0, cy - pad), min(H, cy + pad + 1)
                if x0 >= x1 or y0 >= y1:
                    continue
                lx = xx[y0:y1, x0:x1] - cxn * W
                ly = yy[y0:y1, x0:x1] - cyn * H
                spot = np.exp(-(lx * lx + ly * ly) / (2.0 * r * r)) * 0.65 * efade
                frame[y0:y1, x0:x1, 0] += spot * 245.0
                frame[y0:y1, x0:x1, 1] += spot * 135.0
                frame[y0:y1, x0:x1, 2] += spot * 48.0

            out = np.clip(frame, 0, 255).astype(np.uint8)
            if not poster_saved and f == 12:
                Image.fromarray(out).save(
                    VID_DIR / "sizzle-reel-poster.jpg", quality=90
                )
                poster_saved = True
            yield out

    run_ffmpeg_raw_pipe(
        VID_DIR / "forkies-sizzle-reel.mp4",
        VID_DIR / "forkies-sizzle-reel.webm",
        W,
        H,
        FPS,
        frames(),
    )
    print("  -> Rendered forkies-sizzle-reel.mp4 & .webm")


if __name__ == "__main__":
    prepare_images()
    generate_hero_ambient_video()
    generate_sizzle_reel_video()
    print("ALL MEDIA ASSETS GENERATED SUCCESSFULLY.")
