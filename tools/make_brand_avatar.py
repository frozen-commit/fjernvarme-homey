"""Neutral profile avatars for the developer brand (not tied to one app)."""

import math
import os
import sys

from PIL import Image, ImageDraw, ImageFont

BASE = os.path.join(os.path.dirname(__file__), "..")
OUT_DIR = os.path.join(BASE, "store", "avatar")

TOP = (19, 38, 66)     # deep navy
BOTTOM = (7, 17, 32)   # near black-blue
ICE = (127, 227, 255)  # accent
WHITE = (245, 250, 255)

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


def font_at(size):
    for path in FONTS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def monogram(size=1024, text="FC"):
    img = gradient(size)
    d = ImageDraw.Draw(img)
    font = font_at(int(size * 0.40))
    box = d.textbbox((0, 0), text, font=font)
    d.text(
        ((size - (box[2] - box[0])) / 2 - box[0], (size - (box[3] - box[1])) / 2 - box[1]),
        text,
        font=font,
        fill=WHITE + (255,),
    )
    return circle(img)


def snowflake(size=1024):
    img = gradient(size)
    d = ImageDraw.Draw(img)
    c = size / 2
    arm = size * 0.31
    width = max(6, int(size * 0.026))
    for i in range(6):
        angle = math.radians(i * 60)
        x, y = c + arm * math.sin(angle), c - arm * math.cos(angle)
        d.line([c, c, x, y], fill=WHITE + (255,), width=width)
        # two small branches per arm
        for frac in (0.55, 0.78):
            bx, by = c + arm * frac * math.sin(angle), c - arm * frac * math.cos(angle)
            for side in (-1, 1):
                b_angle = angle + side * math.radians(38)
                ex = bx + arm * 0.20 * math.sin(b_angle)
                ey = by - arm * 0.20 * math.cos(b_angle)
                d.line([bx, by, ex, ey], fill=WHITE + (255,), width=width)
    r = size * 0.045
    d.ellipse([c - r, c - r, c + r, c + r], fill=ICE + (255,))
    return circle(img)


def commit_graph(size=1024):
    """Three thick nodes on a branch: reads as a commit graph even at 40 px."""
    img = gradient(size)
    d = ImageDraw.Draw(img)
    cx = size / 2
    width = max(8, int(size * 0.045))
    node = size * 0.085
    top_y, mid_y, bot_y = size * 0.28, size * 0.50, size * 0.72
    right_x = cx + size * 0.17

    # main line and the branch that returns
    d.line([cx, top_y, cx, bot_y], fill=WHITE + (255,), width=width)
    d.line(
        [(cx, mid_y - size * 0.02), (right_x, mid_y), (cx, mid_y + size * 0.10)],
        fill=ICE + (255,),
        width=width,
        joint="curve",
    )

    for x, y, colour in ((cx, top_y, ICE), (cx, mid_y, WHITE), (cx, bot_y, ICE), (right_x, mid_y, ICE)):
        d.ellipse([x - node, y - node, x + node, y + node], fill=colour + (255,))
    return circle(img)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    variants = {
        "brand-monogram": monogram(),
        "brand-snowflake": snowflake(),
        "brand-commit": commit_graph(),
    }
    for name, image in variants.items():
        for size in (1024, 512, 128):
            path = os.path.join(OUT_DIR, f"{name}-{size}.png")
            image.resize((size, size), Image.Resampling.LANCZOS).save(path, "PNG")
            print("wrote", os.path.normpath(path))

    # contact sheet: each variant at 128 px and 40 px
    sheet = Image.new("RGB", (140 * 3 + 40, 250), (10, 14, 22))
    for i, (name, image) in enumerate(variants.items()):
        big = image.resize((128, 128), Image.Resampling.LANCZOS)
        tiny = image.resize((40, 40), Image.Resampling.LANCZOS)
        sheet.paste(big, (20 + i * 140, 24), big)
        sheet.paste(tiny, (20 + i * 140 + 44, 180), tiny)
    sheet.save(os.path.join(OUT_DIR, "brand-preview.png"), "PNG")
    print("preview:", os.path.normpath(os.path.join(OUT_DIR, "brand-preview.png")))
    return 0


if __name__ == "__main__":
    sys.exit(main())
