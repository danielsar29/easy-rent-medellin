from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "campaigns" / "meta-international-whatsapp" / "social-launch-kit"

BRAND_DARK = (13, 88, 77)
BRAND_TEAL = (35, 186, 151)
BRAND_YELLOW = (247, 190, 26)
WHITE = (255, 255, 255)
BLACK = (12, 12, 12)


def font(size, bold=False):
    name = "arialbd.ttf" if bold else "arial.ttf"
    for path in [
        Path("C:/Windows/Fonts") / name,
        Path("C:/Windows/Fonts/segoeuib.ttf" if bold else "segoeui.ttf"),
    ]:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def cover_crop(img, size, focus=(0.5, 0.5)):
    src_w, src_h = img.size
    dst_w, dst_h = size
    scale = max(dst_w / src_w, dst_h / src_h)
    new_w, new_h = int(src_w * scale), int(src_h * scale)
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    x = int((new_w - dst_w) * focus[0])
    y = int((new_h - dst_h) * focus[1])
    return resized.crop((x, y, x + dst_w, y + dst_h))


def draw_text(draw, xy, text, fnt, fill=WHITE, anchor=None, spacing=8):
    draw.multiline_text(xy, text, font=fnt, fill=fill, anchor=anchor, spacing=spacing)


def fit_text(draw, text, max_w, start_size, bold=False):
    size = start_size
    while size > 16:
        f = font(size, bold)
        box = draw.multiline_textbbox((0, 0), text, font=f, spacing=8)
        if box[2] - box[0] <= max_w:
            return f
        size -= 2
    return font(size, bold)


def save_jpg(img, name):
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    img.convert("RGB").save(path, quality=92, optimize=True)
    return path


def save_png(img, name):
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    return path


def make_profile():
    logo = Image.open(ROOT / "easy-rent-logo.png").convert("RGB")
    img = Image.new("RGB", (1080, 1080), BRAND_DARK)
    logo = cover_crop(logo, (940, 940), (0.5, 0.43))
    img.paste(logo, (70, 70))
    return save_png(img, "profile-instagram-facebook.png")


def make_facebook_cover():
    base = Image.open(ROOT / "dist/images/home/fleet-hero.jpg").convert("RGB")
    img = cover_crop(base, (1640, 624), (0.55, 0.45))
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.rectangle((0, 0, 680, 624), fill=(0, 0, 0, 145))
    od.rectangle((0, 0, 1640, 624), fill=(0, 0, 0, 35))
    img = Image.alpha_composite(img.convert("RGBA"), overlay)
    draw = ImageDraw.Draw(img)
    draw_text(draw, (80, 86), "EASY RENT", font(78, True), WHITE)
    draw_text(draw, (84, 175), "MEDELLIN", font(34, False), BRAND_YELLOW)
    draw_text(draw, (80, 270), "Renta de carros en Medellin\nEntrega en aeropuerto\nMazda 2 y Toyota Fortuner", font(37, True), WHITE)
    draw_text(draw, (80, 495), "WhatsApp +57 310 471 1489", font(34, True), BRAND_TEAL)
    return save_jpg(img, "facebook-cover-1640x624.jpg")


def make_story_template(name, title, subtitle):
    img = Image.new("RGB", (1080, 1920), BRAND_DARK)
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 1450, 1080, 1920), fill=BRAND_TEAL)
    draw.ellipse((345, 290, 735, 680), fill=(255, 255, 255))
    draw_text(draw, (540, 440), title[:2].upper(), font(120, True), BRAND_DARK, anchor="mm")
    draw_text(draw, (540, 830), title, fit_text(draw, title, 830, 90, True), WHITE, anchor="mm")
    draw_text(draw, (540, 1015), subtitle, fit_text(draw, subtitle, 820, 46, False), (230, 255, 248), anchor="mm")
    draw_text(draw, (540, 1660), "Easy Rent Medellin", font(56, True), WHITE, anchor="mm")
    draw_text(draw, (540, 1740), "WhatsApp 310 471 1489", font(40, True), WHITE, anchor="mm")
    return save_jpg(img, f"highlight-{name}-1080x1920.jpg")


def make_feed_card(name, image_path, title, subtitle, cta):
    base = Image.open(image_path).convert("RGB")
    img = cover_crop(base, (1080, 1080), (0.5, 0.48)).convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.rectangle((0, 0, 1080, 1080), fill=(0, 0, 0, 45))
    od.rectangle((0, 705, 1080, 1080), fill=(0, 0, 0, 165))
    img = Image.alpha_composite(img, overlay)
    draw = ImageDraw.Draw(img)
    draw_text(draw, (56, 52), "EASY RENT MEDELLIN", font(34, True), WHITE)
    draw_text(draw, (56, 750), title, fit_text(draw, title, 930, 68, True), WHITE)
    draw_text(draw, (56, 850), subtitle, fit_text(draw, subtitle, 930, 38, False), (235, 245, 242))
    draw.rounded_rectangle((56, 958, 520, 1022), radius=12, fill=BRAND_TEAL)
    draw_text(draw, (88, 971), cta, font(30, True), WHITE)
    return save_jpg(img, f"feed-{name}-1080x1080.jpg")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    outputs = [
        make_profile(),
        make_facebook_cover(),
        make_story_template("aeropuerto", "Aeropuerto", "Entrega en Jose Maria Cordova"),
        make_story_template("flota", "Flota", "Mazda 2, CX-30, Picanto y Fortuner"),
        make_story_template("fortuner", "Fortuner", "Espacio para familia y equipaje"),
        make_story_template("mazda2", "Mazda 2", "Agil para Medellin"),
        make_story_template("precios", "Precios", "Cotiza por dias o por mes"),
        make_story_template("requisitos", "Requisitos", "Licencia, documento y deposito"),
        make_story_template("whatsapp", "WhatsApp", "+57 310 471 1489"),
        make_feed_card(
            "aeropuerto-flota",
            ROOT / "dist/images/home/fleet-hero.jpg",
            "Tu carro listo en Medellin",
            "Entrega en aeropuerto y atencion por WhatsApp.",
            "Cotiza por WhatsApp",
        ),
        make_feed_card(
            "toyota-fortuner",
            ROOT / "dist/images/vehicles/fortuner/exterior-front.jpg",
            "Toyota Fortuner",
            "Ideal para familia, equipaje y viajes por carretera.",
            "Consultar disponibilidad",
        ),
        make_feed_card(
            "mazda-2",
            ROOT / "dist/images/vehicles/mazda2/exterior-front.jpg",
            "Mazda 2",
            "Comodo, economico y facil para moverte por Medellin.",
            "Cotizar ahora",
        ),
    ]
    print("\\n".join(str(p) for p in outputs))


if __name__ == "__main__":
    main()
