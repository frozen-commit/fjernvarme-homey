"""Generate the Fjernvarme DK icon: radiator with heat waves on a teal gradient."""

import os
import sys
from PIL import Image, ImageDraw, ImageFilter

BASE = os.path.join(os.path.dirname(__file__), "..")
OUT_APP = os.path.join(BASE, "assets", "images")
OUT_DRIVER = os.path.join(BASE, "drivers", "fjernvarme", "assets", "images")
PREVIEW = os.path.join(BASE, "assets", "preview-icon.png")

APP_SIZES = {"small": (250, 175), "large": (500, 350), "xlarge": (1000, 700)}
DRIVER_SIZES = {"small": 75, "large": 500, "xlarge": 1000}

TOP = (17, 94, 89)
BOTTOM = (6, 48, 47)
WHITE = (255, 255, 255)
CYAN = (45, 212, 191)
GLOW = (94, 234, 212)


def gradient(width, height, top=TOP, bottom=BOTTOM):
    img = Image.new("RGBA", (width, height), top + (255,))
    draw = ImageDraw.Draw(img)
    for y in range(height):
        t = y / max(1, height - 1)
        t = t * t * (3 - 2 * t)
        color = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (width, y)], fill=color + (255,))
    return img


def draw_waves(draw, cx, base_y, size, count=3):
    """Three clearly separated heat arcs above the radiator."""
    for i in range(count):
        y = base_y - i * size * 0.115
        half = size * (0.105 + 0.055 * i)
        width = max(2, int(size * 0.045))
        draw.arc(
            [cx - half, y - size * 0.075, cx + half, y + size * 0.075],
            start=200,
            end=340,
            fill=(214, 255, 248, 255),
            width=width,
        )


def draw_radiator(draw, cx, cy, size, color=WHITE):
    body_w = size * 0.60
    body_h = size * 0.42
    left = cx - body_w / 2
    top = cy - body_h / 2
    radius = size * 0.07
    draw.rounded_rectangle(
        [left, top, left + body_w, top + body_h], radius=radius, fill=color + (255,)
    )
    fins = 4
    gap = body_w * 0.055
    fin_w = (body_w - gap * (fins + 1)) / fins
    slot_top = top + body_h * 0.16
    slot_h = body_h * 0.68
    for i in range(fins):
        x0 = left + gap + i * (fin_w + gap)
        draw.rounded_rectangle(
            [x0, slot_top, x0 + fin_w, slot_top + slot_h],
            radius=fin_w * 0.42,
            fill=(9, 84, 80, 255),
        )
    stub_w = size * 0.085
    stub_h = size * 0.09
    for x_center in (cx - body_w * 0.30, cx + body_w * 0.30):
        draw.rounded_rectangle(
            [x_center - stub_w / 2, top + body_h, x_center + stub_w / 2, top + body_h + stub_h],
            radius=stub_w * 0.35,
            fill=CYAN + (255,),
        )


def glyph_layer(size):
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    draw_waves(draw, size / 2, size * 0.44, size)
    draw_radiator(draw, size / 2, size * 0.68, size * 0.86)
    return layer


def build_square(size):
    img = gradient(size, size)
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse(
        [size * 0.16, size * 0.20, size * 0.84, size * 0.88], fill=(45, 212, 191, 30)
    )
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(size * 0.06)))
    img.alpha_composite(glyph_layer(size))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255
    )
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def build_wide(width, height):
    img = gradient(width, height)
    glyph = int(height * 0.94)
    img.alpha_composite(glyph_layer(glyph), (int(width / 2 - glyph / 2), int(height / 2 - glyph / 2)))
    return img


def main():
    os.makedirs(OUT_APP, exist_ok=True)
    os.makedirs(OUT_DRIVER, exist_ok=True)
    for name, (w, h) in APP_SIZES.items():
        path = os.path.join(OUT_APP, f"{name}.png")
        build_wide(w, h).convert("RGB").save(path, "PNG")
        print("wrote", os.path.normpath(path), f"{w}x{h}")
    for name, size in DRIVER_SIZES.items():
        path = os.path.join(OUT_DRIVER, f"{name}.png")
        build_square(size).save(path, "PNG")
        print("wrote", os.path.normpath(path), f"{size}x{size}")
    build_square(500).convert("RGB").save(PREVIEW, "PNG")
    print("preview:", PREVIEW)
    return 0


if __name__ == "__main__":
    sys.exit(main())
