from pathlib import Path
import math
import shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter


ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[2]
OUT = ROOT / "language-highlights"
REELS = OUT / "reel-covers"
STORIES = OUT / "stories"
COVERS = OUT / "covers"
MANIFEST = OUT / "content-plan.md"


W, H = 1080, 1920
SQ = 1080


def font(size, bold=False):
    candidates = [
        Path("C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"),
        Path("C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


FONTS = {
    "tiny": font(32),
    "small": font(42),
    "body": font(52),
    "sub": font(64, True),
    "title": font(96, True),
    "mega": font(158, True),
}


COLORS = {
    "ink": (21, 33, 41),
    "muted": (82, 98, 109),
    "cream": (244, 240, 230),
    "teal": (10, 132, 128),
    "green": (22, 101, 52),
    "gold": (226, 169, 66),
    "blue": (28, 91, 145),
    "white": (255, 255, 255),
}


def ensure_dirs():
    for p in [OUT, REELS, STORIES, COVERS]:
        p.mkdir(parents=True, exist_ok=True)


def load_cover_photo(path):
    img = Image.open(path).convert("RGB")
    iw, ih = img.size
    scale = max(W / iw, H / ih)
    nw, nh = int(iw * scale), int(ih * scale)
    img = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - W) // 2
    top = (nh - H) // 2
    return img.crop((left, top, left + W, top + H))


def load_square_photo(path):
    img = Image.open(path).convert("RGB")
    iw, ih = img.size
    side = min(iw, ih)
    left = (iw - side) // 2
    top = (ih - side) // 2
    img = img.crop((left, top, left + side, top + side))
    return img.resize((SQ, SQ), Image.Resampling.LANCZOS)


def overlay_gradient(img, top_alpha=70, bottom_alpha=190):
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    px = overlay.load()
    for y in range(img.height):
        t = y / max(1, img.height - 1)
        alpha = int(top_alpha * (1 - t) + bottom_alpha * t)
        for x in range(img.width):
            px[x, y] = (0, 0, 0, alpha)
    return Image.alpha_composite(img.convert("RGBA"), overlay)


def rounded_rect(draw, xy, fill, radius=28, outline=None, width=1):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def text_size(draw, text, fnt):
    box = draw.textbbox((0, 0), text, font=fnt)
    return box[2] - box[0], box[3] - box[1]


def wrap_text(draw, text, fnt, max_width):
    words = text.split()
    lines, line = [], ""
    for word in words:
        trial = f"{line} {word}".strip()
        if text_size(draw, trial, fnt)[0] <= max_width:
            line = trial
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def draw_brand(draw, y=68):
    draw.text((72, y), "EASY RENT", font=FONTS["sub"], fill=COLORS["white"])
    draw.text((72, y + 70), "MEDELLIN", font=FONTS["tiny"], fill=(228, 235, 232))
    rounded_rect(draw, (760, y + 10, 1008, y + 76), fill=COLORS["teal"], radius=18)
    draw.text((790, y + 24), "WhatsApp", font=FONTS["tiny"], fill=COLORS["white"])


def draw_footer(draw, phone="+57 310 471 1489"):
    rounded_rect(draw, (72, 1682, 1008, 1818), fill=(255, 255, 255, 235), radius=34)
    draw.text((118, 1718), "Airport, hotel and city delivery", font=FONTS["tiny"], fill=COLORS["muted"])
    draw.text((118, 1762), phone, font=FONTS["small"], fill=COLORS["ink"])


def make_story(lang, key, photo, headline, body, cta, accent):
    img = overlay_gradient(load_cover_photo(photo))
    draw = ImageDraw.Draw(img)
    draw_brand(draw)
    rounded_rect(draw, (72, 250, 302, 326), fill=accent, radius=22)
    draw.text((104, 268), lang, font=FONTS["tiny"], fill=COLORS["white"])
    y = 985
    for line in wrap_text(draw, headline, FONTS["title"], 880):
        draw.text((72, y), line, font=FONTS["title"], fill=COLORS["white"])
        y += 106
    y += 18
    for line in wrap_text(draw, body, FONTS["body"], 900):
        draw.text((72, y), line, font=FONTS["body"], fill=(235, 241, 239))
        y += 68
    rounded_rect(draw, (72, y + 36, 610, y + 132), fill=accent, radius=28)
    draw.text((108, y + 58), cta, font=FONTS["small"], fill=COLORS["white"])
    draw_footer(draw)
    dest = STORIES / f"{key}.jpg"
    img.convert("RGB").save(dest, quality=94)
    return dest


def make_cover(lang_code, label, subtitle, photo, accent):
    img = load_cover_photo(photo).filter(ImageFilter.GaussianBlur(radius=4))
    img = overlay_gradient(img, 115, 210)
    draw = ImageDraw.Draw(img)
    cx, cy = W // 2, 800
    draw.ellipse((cx - 280, cy - 280, cx + 280, cy + 280), fill=(255, 255, 255, 230))
    draw.ellipse((cx - 252, cy - 252, cx + 252, cy + 252), outline=accent, width=16)
    tw, th = text_size(draw, lang_code, FONTS["mega"])
    draw.text((cx - tw / 2, cy - th / 2 - 20), lang_code, font=FONTS["mega"], fill=COLORS["ink"])
    tw, _ = text_size(draw, label, FONTS["sub"])
    draw.text((cx - tw / 2, 1110), label, font=FONTS["sub"], fill=COLORS["white"])
    for i, line in enumerate(wrap_text(draw, subtitle, FONTS["body"], 820)):
        tw, _ = text_size(draw, line, FONTS["body"])
        draw.text((cx - tw / 2, 1190 + i * 68), line, font=FONTS["body"], fill=(236, 242, 241))
    draw_footer(draw)
    dest = COVERS / f"cover-{label.lower().replace(' ', '-')}.jpg"
    img.convert("RGB").save(dest, quality=94)
    return dest


def make_reel_cover(key, lang, title, subtitle, photo, accent):
    img = overlay_gradient(load_cover_photo(photo), 90, 205)
    draw = ImageDraw.Draw(img)
    draw_brand(draw)
    rounded_rect(draw, (72, 250, 255, 326), fill=accent, radius=22)
    draw.text((107, 268), lang, font=FONTS["tiny"], fill=COLORS["white"])
    y = 1110
    for line in wrap_text(draw, title, FONTS["title"], 900):
        draw.text((72, y), line, font=FONTS["title"], fill=COLORS["white"])
        y += 106
    y += 20
    for line in wrap_text(draw, subtitle, FONTS["body"], 880):
        draw.text((72, y), line, font=FONTS["body"], fill=(237, 242, 241))
        y += 68
    draw_footer(draw)
    dest = REELS / f"reel-cover-{key}.jpg"
    img.convert("RGB").save(dest, quality=94)
    return dest


def copy_video_manifest():
    video_dir = Path("C:/Users/pc/Downloads/videos con idiomas")
    rows = []
    for path in sorted(video_dir.glob("*.mp4")):
        name = path.name.lower()
        if name.startswith("español"):
            lang = "ES"
        elif name.startswith("ingles"):
            lang = "EN"
        elif name.startswith("italiano"):
            lang = "IT"
        else:
            lang = "?"
        vehicle = "Fortuner" if "fortuner" in name else "Mazda 2"
        rows.append((lang, vehicle, path.name))
    return rows


def recommended_reels():
    return [
        ("ES", "Fortuner", "español Fortuner_negra_llega_al_aeropuerto_202607171859.mp4", "reel-covers/reel-cover-es-fortuner.jpg", "Prioridad 1"),
        ("EN", "Fortuner", "ingles fortuner Airport_arrival_black_Fortuner_2012_202607171859.mp4", "reel-covers/reel-cover-en-fortuner.jpg", "Prioridad 1"),
        ("IT", "Fortuner", "italiano Black_Fortuner_arriving_at_airport_202607171859.mp4", "reel-covers/reel-cover-it-fortuner.jpg", "Prioridad 1"),
        ("ES", "Mazda 2", "español Mazda_2_from_airport_to_202607171859.mp4", "reel-covers/reel-cover-es-mazda2.jpg", "Prioridad 2"),
        ("EN", "Mazda 2", "ingles Mazda_2_ready_for_Medellín_202607171859.mp4", "reel-covers/reel-cover-en-mazda2.jpg", "Prioridad 2"),
    ]


def main():
    ensure_dirs()
    photos = {
        "airport": REPO / "public/images/home/fleet-hero.jpg",
        "fortuner": REPO / "public/images/vehicles/fortuner/exterior-front.jpg",
        "fortuner_white": REPO / "public/images/vehicles/fortuner-white/exterior-side.jpg",
        "mazda2": REPO / "public/images/vehicles/mazda2/exterior-front.jpg",
        "cx30": REPO / "public/images/vehicles/cx30/exterior-front.jpg",
        "picanto": REPO / "public/images/vehicles/picanto/exterior-front.jpg",
    }

    made = []
    made.append(make_cover("ES", "Espanol", "Viaja en Medellin con entrega en aeropuerto", photos["airport"], COLORS["teal"]))
    made.append(make_cover("EN", "English", "Rent a car in Medellin before you land", photos["fortuner"], COLORS["blue"]))
    made.append(make_cover("IT", "Italiano", "Auto pronta a Medellin per il tuo viaggio", photos["fortuner_white"], COLORS["green"]))

    story_defs = [
        ("ES", "es-01-aeropuerto", photos["airport"], "Tu carro listo al llegar", "Entrega en el aeropuerto Jose Maria Cordova, hotel o ciudad.", "Cotizar por WhatsApp", COLORS["teal"]),
        ("ES", "es-02-flota", photos["fortuner"], "Fortuner, Mazda y mas opciones", "Carros para ciudad, familia, equipaje y carretera.", "Ver disponibilidad", COLORS["gold"]),
        ("ES", "es-03-requisitos", photos["mazda2"], "Reserva facil por WhatsApp", "Envia fechas, carro deseado y lugar de entrega.", "Escribir ahora", COLORS["green"]),
        ("EN", "en-01-airport", photos["airport"], "Your car ready at landing", "Airport, hotel and city delivery for travelers in Medellin.", "Quote on WhatsApp", COLORS["blue"]),
        ("EN", "en-02-fleet", photos["fortuner_white"], "SUVs and compact cars", "Choose comfort for family trips or easy city driving.", "Check availability", COLORS["teal"]),
        ("EN", "en-03-how-to-book", photos["cx30"], "Book before your flight", "Send dates, preferred car and delivery point.", "Message us", COLORS["green"]),
        ("IT", "it-01-aeroporto", photos["airport"], "Auto pronta in aeroporto", "Consegna in aeroporto, hotel o citta a Medellin.", "Scrivici su WhatsApp", COLORS["green"]),
        ("IT", "it-02-flotta", photos["fortuner"], "SUV e auto compatte", "Comode per famiglia, bagagli, citta e strada.", "Verifica disponibilita", COLORS["gold"]),
        ("IT", "it-03-prenota", photos["picanto"], "Prenota prima di arrivare", "Invia date, auto preferita e punto di consegna.", "Messaggio WhatsApp", COLORS["blue"]),
    ]
    for args in story_defs:
        made.append(make_story(*args))

    reel_defs = [
        ("es-fortuner", "ES", "Toyota Fortuner en Medellin", "Entrega en aeropuerto, hotel o ciudad.", photos["fortuner"], COLORS["teal"]),
        ("en-fortuner", "EN", "Fortuner ready in Medellin", "Airport pickup for travelers.", photos["fortuner_white"], COLORS["blue"]),
        ("it-fortuner", "IT", "Fortuner pronta a Medellin", "Consegna in aeroporto o hotel.", photos["fortuner"], COLORS["green"]),
        ("es-mazda2", "ES", "Mazda 2 para Medellin", "Practico, comodo y facil de manejar.", photos["mazda2"], COLORS["gold"]),
        ("en-mazda2", "EN", "Mazda 2 city rental", "Easy airport delivery in Medellin.", photos["mazda2"], COLORS["blue"]),
    ]
    for args in reel_defs:
        made.append(make_reel_cover(*args))

    rows = copy_video_manifest()
    with MANIFEST.open("w", encoding="utf-8") as f:
        f.write("# Easy Rent Social Content Plan\n\n")
        f.write("## Destacados recomendados\n\n")
        f.write("- `Espanol`: portada `covers/cover-espanol.jpg`; stories `es-01-aeropuerto`, `es-02-flota`, `es-03-requisitos`.\n")
        f.write("- `English`: portada `covers/cover-english.jpg`; stories `en-01-airport`, `en-02-fleet`, `en-03-how-to-book`.\n")
        f.write("- `Italiano`: portada `covers/cover-italiano.jpg`; stories `it-01-aeroporto`, `it-02-flotta`, `it-03-prenota`.\n\n")
        f.write("## Reels\n\n")
        f.write("Usar las portadas de `reel-covers/` y publicar 1 reel por idioma primero. Si Instagram vuelve a limitar por marca de agua, recrear el video desde fuente limpia en vez de borrar marcas de agua.\n\n")
        f.write("## Orden recomendado de reels\n\n")
        f.write("| Idioma | Vehiculo | Video | Portada | Orden |\n")
        f.write("|---|---|---|---|---|\n")
        for lang, vehicle, video, cover, order in recommended_reels():
            f.write(f"| {lang} | {vehicle} | `{video}` | `{cover}` | {order} |\n")
        f.write("\n")
        f.write("## Videos disponibles por idioma\n\n")
        f.write("| Idioma | Vehiculo | Archivo |\n")
        f.write("|---|---|---|\n")
        for lang, vehicle, name in rows:
            f.write(f"| {lang} | {vehicle} | `{name}` |\n")
        f.write("\n## Copys cortos\n\n")
        f.write("### Espanol\nLlegas a Medellin? Tenemos carro listo en aeropuerto, hotel o ciudad. Cotiza por WhatsApp: +57 310 471 1489\n\n")
        f.write("### English\nLanding in Medellin? Your car can be ready at the airport, hotel or city. WhatsApp: +57 310 471 1489\n\n")
        f.write("### Italiano\nArrivi a Medellin? Auto pronta in aeroporto, hotel o citta. WhatsApp: +57 310 471 1489\n")

    print(f"Created {len(made)} assets in {OUT}")
    print(MANIFEST)


if __name__ == "__main__":
    main()
