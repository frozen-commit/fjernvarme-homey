"""Two avatar variants: simplified radiator glyph and an FC monogram."""

import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE = os.path.join(os.path.dirname(__file__), "..")
OUT_DIR = os.path.join(BASE, "store", "avatar")

TOP = (17, 94, 89)
BOTTOM = (5, 38, 38)
CYAN = (45, 212, 191)
WHITE = (255, 255, 255)

FONTS = [
    r"C:\Windows\Fonts\seguisb.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
]


def gradient(size):
    img = Image.new("RGBA", (size, size), TOP + (255,))
    draw = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        t = t * t * (3 - 2 * t)
        color = tuple(int(TOP[i] + (BOTTOM[i] - TOP[i]) * t) for i in range(3))
        draw.line([(0, y), (size, y)], fill=color + (255,))
    return img


def circle(img):
    size = img.size[0]
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def glyph_variant(size=1024):
    """A chunkier radiator: three fins, thicker waves, reads at 40 px."""
    img = gradient(size)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([size * 0.16, size * 0.14, size * 0.84, size * 0.82], fill=CYAN + (52,))
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(size * 0.08)))

    d = ImageDraw.Draw(img)
    # waves
    for i in range(3):
        half = size * (0.13 + 0.075 * i)
        y = size * (0.40 - 0.075 * i)
        d.arc(
            [size / 2 - half, y - size * 0.085, size / 2 + half, y + size * 0.085],
            start=200,
            end=340,
            fill=(214, 255, 248, 255),
            width=max(6, int(size * 0.028)),
        )
    # body
    bw, bh = size * 0.58, size * 0.34
    left, top = size / 2 - bw / 2, size * 0.60
    d.rounded_rectangle([left, top, left + bw, top + bh], radius=size * 0.06, fill=WHITE + (255,))
    # three fins
    gap = bw * 0.08
    fin_w = (bw - gap * 4) / 3
    for i in range(3):
        x0 = left + gap + i * (fin_w + gap)
        d.rounded_rectangle(
            [x0, top + bh * 0.18, x0 + fin_w, top + bh * 0.82],
            radius=fin_w * 0.45,
            fill=(9, 84, 80, 255),
        )
    # stubs
    for x in (size / 2 - bw * 0.32, size / 2 + bw * 0.32):
        d.rounded_rectangle(
            [x - size * 0.035, top + bh, x + size * 0.035, top + bh + size * 0.07],
            radius=size * 0.02,
            fill=CYAN + (255,),
        )
    return circle(img)


def monogram_variant(size=1024, text="FC"):
    img = gradient(size)
    d = ImageDraw.Draw(img)
    font = None
    for path in FONTS:
        if os.path.exists(path):
            font = ImageFont.truetype(path, int(size * 0.42))
            break
    if font is None:
        font = ImageFont.load_default()
    box = d.textbbox((0, 0), text, font=font)
    d.text(
        ((size - (box[2] - box[0])) / 2 - box[0], (size - (box[3] - box[1])) / 2 - box[1] - size * 0.03),
        text,
        font=font,
        fill=WHITE + (255,),
    )
    # one cyan heat arc underneath, as the brand accent
    half = size * 0.20
    d.arc(
        [size / 2 - half, size * 0.66, size / 2 + half, size * 0.80],
        start=200,
        end=340,
        fill=CYAN + (255,),
        width=max(6, int(size * 0.022)),
    )
    return circle(img)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for name, image in (("avatar-icon", glyph_variant()), ("avatar-fc", monogram_variant())):
        for size in (1024, 512, 128):
            path = os.path.join(OUT_DIR, f"{name}-{size}.png")
            image.resize((size, size), Image.LANCZOS).save(path, "PNG")
            print("wrote", os.path.normpath(path))
    return 0


if __name__ == "__main__":
    sys.exit(main())
