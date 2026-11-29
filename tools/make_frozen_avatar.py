"""Frozen-looking FC monogram: ice gradient, frost texture and a cold rim."""

import os
import random
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

BASE = os.path.join(os.path.dirname(__file__), "..")
OUT_DIR = os.path.join(BASE, "store", "avatar")

TOP = (19, 38, 66)
BOTTOM = (7, 17, 32)
ICE = (127, 227, 255)
RIM = (255, 255, 255)
TEXT_TOP = (228, 246, 255)
TEXT_BOTTOM = (126, 199, 240)

FONTS = [
    r"C:\Windows\Fonts\seguisb.ttf",
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
]


def gradient(size, top, bottom, horizontal=False):
    img = Image.new("RGBA", (size, size), top + (255,))
    draw = ImageDraw.Draw(img)
    for i in range(size):
        t = i / max(1, size - 1)
        t = t * t * (3 - 2 * t)
        color = tuple(int(top[c] + (bottom[c] - top[c]) * t) for c in range(3))
        if horizontal:
            draw.line([(i, 0), (i, size)], fill=color + (255,))
        else:
            draw.line([(0, i), (size, i)], fill=color + (255,))
    return img


def font_at(size):
    for path in FONTS:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def circle(img):
    size = img.size[0]
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def text_mask(size, text='FC', scale=0.40, track=0.0):
    """White-on-black mask of the letters, centred."""
    mask = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(mask)
    font = font_at(int(size * scale))
    box = d.textbbox((0, 0), text, font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    d.text(((size - w) / 2 - box[0] + track, (size - h) / 2 - box[1]), text, font=font, fill=255)
    return mask


def frozen(size=1024):
    """Bright ice letters on the navy circle: gradient only inside the glyph."""
    mask = text_mask(size, scale=0.42)

    # 1. letters: vertical ice gradient, masked to the glyph
    fill = gradient(size, TEXT_TOP, TEXT_BOTTOM)
    letters = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    letters.paste(fill, (0, 0), mask)

    # 2. frost inside the letters: clustered crystals near the edges + fine haze
    haze = Image.effect_noise((size, size), 30).convert('L')
    # a blur of the glyph mask makes the frost heavier along the letter edges
    edge_bias = mask.filter(ImageFilter.GaussianBlur(size * 0.02))
    frost_alpha = ImageChops.multiply(
        haze.point(lambda v: int(v * 0.55)),
        edge_bias.point(lambda v: int(120 + v * 0.53)),
    )
    frost = Image.new('RGBA', (size, size), (255, 255, 255, 0))
    frost.putalpha(frost_alpha)
    speckled = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    speckled.paste(frost, (0, 0), mask)
    letters = Image.alpha_composite(letters, speckled)

    # 2b. a few bright ice sparkles
    random.seed(11)
    sparkles = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sparkles)
    for _ in range(14):
        cx = random.uniform(size * 0.2, size * 0.8)
        cy = random.uniform(size * 0.2, size * 0.8)
        r = random.uniform(size * 0.004, size * 0.011)
        sd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RIM + (200,))
    sparkles = sparkles.filter(ImageFilter.GaussianBlur(size * 0.0035))
    sparkles_masked = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    sparkles_masked.paste(sparkles, (0, 0), mask)
    letters = Image.alpha_composite(letters, sparkles_masked)

    # 2c. cold sheen across the letters, like light on ice
    sheen = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    sh = ImageDraw.Draw(sheen)
    sh.polygon(
        [(0, size * 0.30), (size, size * 0.10), (size, size * 0.26), (0, size * 0.46)],
        fill=(255, 255, 255, 26),
    )
    sheen_masked = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    sheen_masked.paste(sheen, (0, 0), mask)
    letters = Image.alpha_composite(letters, sheen_masked)

    # 3. thin ice cracks, also masked to the letters
    random.seed(4)
    cracks = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cracks)
    for _ in range(30):
        x0 = random.uniform(size * 0.15, size * 0.85)
        y0 = random.uniform(size * 0.2, size * 0.8)
        length = random.uniform(size * 0.05, size * 0.18)
        slope = random.uniform(-0.9, 0.9)
        cd.line(
            [x0, y0, x0 + length * 0.5, y0 + length * slope],
            fill=RIM + (60,),
            width=max(1, int(size * 0.0035)),
        )
    cracks_masked = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    cracks_masked.paste(cracks, (0, 0), mask)
    letters = Image.alpha_composite(letters, cracks_masked)

    # 4. bright rim around the glyph (dilated mask minus mask)
    grown = mask.filter(ImageFilter.MaxFilter(11))
    rim_mask = ImageChops.subtract(grown, mask).filter(ImageFilter.GaussianBlur(size * 0.004))
    rim = Image.new('RGBA', (size, size), RIM + (235,))
    rim_masked = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    rim_masked.paste(rim, (0, 0), rim_mask)

    # 5. navy circle with a cold glow behind the letters
    bg = gradient(size, TOP, BOTTOM)
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    glow.paste(ICE + (150,), (0, 0), mask)
    bg = Image.alpha_composite(bg, glow.filter(ImageFilter.GaussianBlur(size * 0.05)))

    out = Image.alpha_composite(bg, letters)
    out = Image.alpha_composite(out, rim_masked)
    return circle(out)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    img = frozen()
    for size in (1024, 512, 128):
        path = os.path.join(OUT_DIR, f'brand-frozen-{size}.png')
        img.resize((size, size), Image.Resampling.LANCZOS).save(path, 'PNG')
        print('wrote', os.path.normpath(path))

    sheet = Image.new('RGB', (330, 210), (10, 14, 22))
    big = img.resize((128, 128), Image.Resampling.LANCZOS)
    small = img.resize((40, 40), Image.Resampling.LANCZOS)
    plain = Image.open(os.path.join(OUT_DIR, 'brand-monogram-1024.png')).resize((128, 128), Image.Resampling.LANCZOS)
    sheet.paste(plain, (20, 24), plain)
    sheet.paste(big, (170, 24), big)
    sheet.paste(small, (214, 168), small)
    sheet.save(os.path.join(OUT_DIR, 'frozen-preview.png'), 'PNG')
    print('preview:', os.path.normpath(os.path.join(OUT_DIR, 'frozen-preview.png')))
    return 0


if __name__ == '__main__':
    sys.exit(main())
