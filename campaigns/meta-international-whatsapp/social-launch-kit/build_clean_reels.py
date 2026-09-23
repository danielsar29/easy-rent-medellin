from pathlib import Path
import math
import subprocess

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter


ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
OUT = ROOT / "language-highlights" / "clean-reels"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 720, 1280
FPS = 24


def font(size, bold=False):
    candidates = [
        Path("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"),
        Path("C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


F = {
    "brand": font(50, True),
    "small": font(26),
    "phone": font(36),
    "body": font(42),
    "title": font(72, True),
}


COLORS = {
    "white": (255, 255, 255),
    "ink": (19, 31, 39),
    "muted": (84, 99, 109),
    "teal": (9, 132, 128),
    "blue": (29, 94, 150),
    "green": (22, 112, 69),
    "gold": (218, 159, 55),
}


def build_gradient_overlay():
    alpha = np.linspace(35, 200, H, dtype=np.uint8).reshape(H, 1)
    overlay = np.zeros((H, W, 4), dtype=np.uint8)
    overlay[:, :, 3] = alpha
    return Image.fromarray(overlay, "RGBA")


GRADIENT_OVERLAY = build_gradient_overlay()


def wrap(draw, text, fnt, max_width):
    words, lines, line = text.split(), [], ""
    for word in words:
        trial = f"{line} {word}".strip()
        box = draw.textbbox((0, 0), trial, font=fnt)
        if box[2] - box[0] <= max_width:
            line = trial
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def cover(path, zoom, pan_x=0.5, pan_y=0.5):
    src = Image.open(path).convert("RGB")
    iw, ih = src.size
    scale = max(W / iw, H / ih) * zoom
    nw, nh = int(iw * scale), int(ih * scale)
    src = src.resize((nw, nh), Image.Resampling.LANCZOS)
    left = int((nw - W) * pan_x)
    top = int((nh - H) * pan_y)
    return src.crop((left, top, left + W, top + H))


def gradient(img):
    return Image.alpha_composite(img.convert("RGBA"), GRADIENT_OVERLAY)


def rr(draw, xy, fill, radius=22):
    draw.rounded_rectangle(xy, radius=radius, fill=fill)


def draw_brand(draw, lang, accent):
    draw.text((48, 48), "EASY RENT", font=F["brand"], fill=COLORS["white"])
    draw.text((50, 104), "MEDELLIN", font=F["small"], fill=(230, 236, 233))
    rr(draw, (48, 172, 178, 224), accent, 16)
    draw.text((77, 185), lang, font=F["small"], fill=COLORS["white"])
    rr(draw, (476, 52, 672, 104), COLORS["teal"], 16)
    draw.text((514, 65), "WhatsApp", font=F["small"], fill=COLORS["white"])


def draw_footer(draw):
    rr(draw, (48, 1130, 672, 1236), (255, 255, 255, 238), 24)
    draw.text((82, 1150), "Airport, hotel and city delivery", font=F["small"], fill=COLORS["muted"])
    draw.text((82, 1184), "+57 310 471 1489", font=F["phone"], fill=COLORS["ink"])


def frame(scene, frame_idx, frames_per_scene):
    progress = frame_idx / max(1, frames_per_scene - 1)
    ease = 0.5 - 0.5 * math.cos(progress * math.pi)
    zoom = 1.03 + 0.08 * ease
    img = gradient(cover(scene["photo"], zoom, scene.get("pan_x", 0.5), scene.get("pan_y", 0.5)))
    draw = ImageDraw.Draw(img)
    draw_brand(draw, scene["lang"], scene["accent"])

    y = 735
    for line in wrap(draw, scene["title"], F["title"], 620):
        draw.text((48, y), line, font=F["title"], fill=COLORS["white"])
        y += 82
    y += 16
    for line in wrap(draw, scene["body"], F["body"], 620):
        draw.text((50, y), line, font=F["body"], fill=(236, 241, 238))
        y += 52
    draw_footer(draw)

    if frame_idx < 10:
        a = frame_idx / 10
        fade = Image.new("RGBA", (W, H), (0, 0, 0, int(255 * (1 - a))))
        img = Image.alpha_composite(img, fade)
    if frame_idx > frames_per_scene - 12:
        a = (frame_idx - (frames_per_scene - 12)) / 12
        fade = Image.new("RGBA", (W, H), (0, 0, 0, int(255 * a)))
        img = Image.alpha_composite(img, fade)
    return img.convert("RGB")


def render_video(name, scenes, seconds=10):
    out = OUT / name
    total_frames = int(seconds * FPS)
    frames_per_scene = math.ceil(total_frames / len(scenes))
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [
        ffmpeg,
        "-y",
        "-f",
        "rawvideo",
        "-vcodec",
        "rawvideo",
        "-s",
        f"{W}x{H}",
        "-pix_fmt",
        "rgb24",
        "-r",
        str(FPS),
        "-i",
        "-",
        "-an",
        "-vcodec",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "24",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(out),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for i in range(total_frames):
            scene = scenes[min(len(scenes) - 1, i // frames_per_scene)]
            local_idx = i % frames_per_scene
            img = frame(scene, local_idx, frames_per_scene)
            proc.stdin.write(np.asarray(img, dtype=np.uint8).tobytes())
    finally:
        proc.stdin.close()
    code = proc.wait()
    if code != 0:
        raise RuntimeError(f"ffmpeg exited with {code}")
    return out


def main():
    photos = {
        "airport": REPO / "public/images/home/fleet-hero.jpg",
        "fortuner": REPO / "public/images/vehicles/fortuner/exterior-front.jpg",
        "fortuner_seats": REPO / "public/images/vehicles/fortuner/interior-seats.jpg",
        "fortuner_white": REPO / "public/images/vehicles/fortuner-white/exterior-side.jpg",
        "mazda2": REPO / "public/images/vehicles/mazda2/exterior-front.jpg",
        "mazda2_dash": REPO / "public/images/vehicles/mazda2/interior-dashboard.jpg",
    }

    jobs = [
        (
            "clean-reel-es-fortuner.mp4",
            [
                {"lang": "ES", "accent": COLORS["teal"], "photo": photos["airport"], "title": "Llegas a Medellin?", "body": "Tu carro puede estar listo al aterrizar.", "pan_y": 0.45},
                {"lang": "ES", "accent": COLORS["gold"], "photo": photos["fortuner"], "title": "Toyota Fortuner", "body": "Espacio para familia, equipaje y carretera.", "pan_y": 0.55},
                {"lang": "ES", "accent": COLORS["green"], "photo": photos["fortuner_seats"], "title": "Reserva por WhatsApp", "body": "Envia fechas y punto de entrega.", "pan_y": 0.48},
            ],
        ),
        (
            "clean-reel-en-fortuner.mp4",
            [
                {"lang": "EN", "accent": COLORS["blue"], "photo": photos["airport"], "title": "Landing in Medellin?", "body": "Airport, hotel and city delivery.", "pan_y": 0.45},
                {"lang": "EN", "accent": COLORS["teal"], "photo": photos["fortuner_white"], "title": "Fortuner ready", "body": "Room for family, bags and road trips.", "pan_y": 0.52},
                {"lang": "EN", "accent": COLORS["green"], "photo": photos["fortuner"], "title": "Book on WhatsApp", "body": "Send dates and delivery point.", "pan_y": 0.55},
            ],
        ),
        (
            "clean-reel-it-fortuner.mp4",
            [
                {"lang": "IT", "accent": COLORS["green"], "photo": photos["airport"], "title": "Arrivi a Medellin?", "body": "Auto pronta in aeroporto o hotel.", "pan_y": 0.45},
                {"lang": "IT", "accent": COLORS["gold"], "photo": photos["fortuner"], "title": "Toyota Fortuner", "body": "Spazio per famiglia, bagagli e viaggio.", "pan_y": 0.55},
                {"lang": "IT", "accent": COLORS["blue"], "photo": photos["fortuner_white"], "title": "Prenota su WhatsApp", "body": "Invia date e punto di consegna.", "pan_y": 0.52},
            ],
        ),
        (
            "clean-reel-es-mazda2.mp4",
            [
                {"lang": "ES", "accent": COLORS["teal"], "photo": photos["airport"], "title": "Medellin facil", "body": "Entrega en aeropuerto, hotel o ciudad.", "pan_y": 0.45},
                {"lang": "ES", "accent": COLORS["gold"], "photo": photos["mazda2"], "title": "Mazda 2", "body": "Comodo y practico para ciudad.", "pan_y": 0.55},
                {"lang": "ES", "accent": COLORS["green"], "photo": photos["mazda2_dash"], "title": "Cotiza rapido", "body": "WhatsApp +57 310 471 1489.", "pan_y": 0.5},
            ],
        ),
        (
            "clean-reel-en-mazda2.mp4",
            [
                {"lang": "EN", "accent": COLORS["blue"], "photo": photos["airport"], "title": "Medellin city rental", "body": "Airport delivery for travelers.", "pan_y": 0.45},
                {"lang": "EN", "accent": COLORS["teal"], "photo": photos["mazda2"], "title": "Mazda 2", "body": "Compact, comfortable and easy.", "pan_y": 0.55},
                {"lang": "EN", "accent": COLORS["green"], "photo": photos["mazda2_dash"], "title": "Quote on WhatsApp", "body": "Send dates and pickup point.", "pan_y": 0.5},
            ],
        ),
    ]

    created = []
    for name, scenes in jobs:
        created.append(render_video(name, scenes))
    for path in created:
        print(path)


if __name__ == "__main__":
    main()
