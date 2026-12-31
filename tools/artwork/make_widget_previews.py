"""Writes the widget preview SVGs (light and dark) into tools/artwork/.

The previews follow the Homey App Store widget preview guidelines: 1024x1024,
transparent background, simple shapes, no text.
"""
import io
import os

HERE = os.path.dirname(os.path.abspath(__file__))

CARD = dict(x=132, y=262, w=760, h=500, r=70)
INSET = 78

THEMES = {
    "light": dict(card="#FFFFFF", accent="#0F766E", soft="#CBD5E1", good="#16A34A", bad="#DC2626", shadow="#0F2942"),
    "dark": dict(card="#1B2733", accent="#2DD4BF", soft="#38495A", good="#34D399", bad="#F87171", shadow="#000000"),
}


def frame(theme, inner):
    t = THEMES[theme]
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="26" stdDeviation="26" flood-color="{t['shadow']}" flood-opacity="0.22"/>
    </filter>
  </defs>
  <rect x="{CARD['x']}" y="{CARD['y']}" width="{CARD['w']}" height="{CARD['h']}" rx="{CARD['r']}"
        fill="{t['card']}" filter="url(#shadow)"/>
{inner}
</svg>
"""


def bars(theme, heights, colors, expected_y=None, average_y=None):
    t = THEMES[theme]
    left = CARD["x"] + INSET
    right = CARD["x"] + CARD["w"] - INSET
    bottom = CARD["y"] + CARD["h"] - INSET - 20
    count = len(heights)
    slot = (right - left) / count
    bar_w = slot * 0.62
    out = []
    for index, height in enumerate(heights):
        x = left + index * slot + (slot - bar_w) / 2
        y = bottom - height
        out.append(
            f'  <rect x="{x:.1f}" y="{y:.1f}" width="{bar_w:.1f}" height="{height:.1f}" rx="12" '
            f'fill="{colors[index]}"/>'
        )
    if expected_y is not None:
        out.append(
            f'  <line x1="{left:.1f}" y1="{expected_y}" x2="{right:.1f}" y2="{expected_y}" '
            f'stroke="{t["soft"]}" stroke-width="7" stroke-linecap="round" stroke-dasharray="18 16"/>'
        )
    if average_y is not None:
        out.append(
            f'  <line x1="{left:.1f}" y1="{average_y}" x2="{right:.1f}" y2="{average_y}" '
            f'stroke="{t["accent"]}" stroke-opacity="0.55" stroke-width="7" stroke-linecap="round" '
            f'stroke-dasharray="8 14"/>'
        )
    return "\n".join(out)


def history(theme):
    t = THEMES[theme]
    heights = [104, 150, 92, 198, 140, 228, 158, 182, 120]
    colors = [t["accent"]] * len(heights)
    bottom = CARD["y"] + CARD["h"] - INSET - 20
    average = sum(heights) / len(heights)
    return frame(theme, bars(theme, heights, colors, average_y=f"{bottom - average:.1f}"))


def temperature(theme):
    t = THEMES[theme]
    heights = [150, 200, 132, 158, 222, 118, 144, 192, 126]
    bottom = CARD["y"] + CARD["h"] - INSET - 20
    threshold = 178
    # As in the widget: a return temperature above the expected one is red.
    colors = [t["good"] if h < threshold else t["bad"] for h in heights]
    expected_y = f"{bottom - threshold:.1f}"
    average = sum(heights) / len(heights)
    return frame(theme, bars(theme, heights, colors, expected_y=expected_y, average_y=f"{bottom - average:.1f}"))


def now(theme):
    t = THEMES[theme]
    cx, cy = CARD["x"] + 190, CARD["y"] + CARD["h"] / 2
    r = 108
    rows = [(CARD["y"] + 118, 300), (CARD["y"] + 250, 236), (CARD["y"] + 382, 268)]
    parts = [
        f'  <circle cx="{cx}" cy="{cy:.0f}" r="{r}" fill="none" stroke="{t["soft"]}" stroke-width="26"/>',
        f'  <path d="M{cx - r} {cy:.0f} A{r} {r} 0 0 1 {cx + 44} {cy - r + 12:.0f}" fill="none" '
        f'stroke="{t["accent"]}" stroke-width="26" stroke-linecap="round"/>',
        f'  <circle cx="{cx}" cy="{cy:.0f}" r="34" fill="{t["accent"]}" fill-opacity="0.22"/>',
    ]
    x = CARD["x"] + 348
    for y, width in rows:
        parts.append(f'  <rect x="{x}" y="{y}" width="{width}" height="44" rx="22" fill="{t["soft"]}"/>')
    first = rows[0]
    parts.append(
        f'  <rect x="{x}" y="{first[0]}" width="150" height="44" rx="22" fill="{t["accent"]}"/>'
    )
    return frame(theme, "\n".join(parts))


WIDGETS = {"history": history, "temperature": temperature, "now": now}


def main():
    for name, fn in WIDGETS.items():
        for theme in ("light", "dark"):
            path = os.path.join(HERE, f"widget-{name}-{theme}.svg")
            with io.open(path, "w", encoding="utf-8") as f:
                f.write(fn(theme))
            print("wrote", os.path.relpath(path, HERE))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
