"""Driver Image: a district heating meter on two pipes, on a white background.

A 3D render, not a photo of a real product. Every shape is modelled in this file.
  python -m venv .venv && .venv/bin/pip install bpy
  .venv/bin/python tools/artwork/driver_image.py driver-image.png [samples] [scale]
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from scene_common import area_light, box, camera, cylinder, material, render, reset, tube  # noqa: E402

out = os.path.abspath(sys.argv[1])
samples = int(sys.argv[2]) if len(sys.argv) > 2 else 400
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
scene = reset(int(1000 * scale), int(1000 * scale), samples)
scene.render.film_transparent = True  # render_pngs.js puts it on pure white
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = -0.35
world = scene.world.node_tree.nodes["Background"]
world.inputs[0].default_value = (0.9, 0.94, 1.0, 1)
world.inputs[1].default_value = 0.55

# Unit: decimetres, so bevels and light sizes stay in a comfortable range.
casing = material("casing", (0.8, 0.82, 0.83), 0.38, Coat_Weight=0.2)
side = material("side", (0.2, 0.24, 0.27), 0.45)
bezel = material("bezel", (0.02, 0.025, 0.03), 0.18, Coat_Weight=0.6)
lcd = material("lcd", (0.5, 0.6, 0.47), 0.35, Emission_Color=(0.5, 0.62, 0.46), Emission_Strength=0.12)
ink = material("ink", (0.015, 0.025, 0.02), 0.6)
steel = material("steel", (0.72, 0.73, 0.75), 0.25, 1.0)
brass = material("brass", (0.76, 0.53, 0.24), 0.27, 1.0)
red = material("red", (0.7, 0.025, 0.02), 0.35, Coat_Weight=0.4)
blue = material("blue", (0.015, 0.12, 0.62), 0.35, Coat_Weight=0.4)
teal = material("teal", (0.005, 0.17, 0.15), 0.35, Coat_Weight=0.4)
rubber = material("rubber", (0.03, 0.03, 0.035), 0.55)

PX = 0.62  # pipes at +-PX
for sign, mark in ((-1, red), (1, blue)):
    x = sign * PX
    cylinder((x, 0, 0), 0.17, 4.1, steel, bevel=0.015)
    for z in (1.42, -1.62):
        cylinder((x, 0, z), 0.185, 0.17, mark, bevel=0.025)


def union(x, z, direction):
    cylinder((x, 0, z), 0.31, 0.24, brass, bevel=0.03, vertices=6)
    cylinder((x, 0, z + direction * 0.17), 0.235, 0.12, brass, bevel=0.02)


# return pipe: flow sensor between two unions
union(PX, -0.62, 1)
union(PX, -1.3, -1)
cylinder((PX, 0, -0.96), 0.25, 0.5, brass, bevel=0.03)
cylinder((PX, -0.2, -0.96), 0.2, 0.3, brass, "y", 0.03)
cylinder((PX, -0.4, -0.96), 0.17, 0.14, side, "y", 0.03)
# supply pipe: tee with the temperature sensor
cylinder((-PX, 0, -0.96), 0.24, 0.42, brass, bevel=0.03)
cylinder((-PX, -0.24, -0.96), 0.12, 0.2, brass, "y", 0.02)
cylinder((-PX, -0.38, -0.96), 0.15, 0.12, brass, "y", 0.02, vertices=6)
cylinder((-PX, -0.5, -0.96), 0.055, 0.16, steel, "y", 0.01)
# cables up into the casing
tube([(-PX, -0.56, -0.96), (-PX, -0.78, -0.97), (-0.5, -0.74, -1.3), (-0.22, -0.55, -1.2), (-0.2, -0.42, -0.8), (-0.2, -0.42, -0.4)], 0.032, rubber)
tube([(PX, -0.46, -0.96), (PX, -0.68, -0.97), (0.5, -0.68, -1.22), (0.24, -0.55, -1.12), (0.2, -0.42, -0.8), (0.2, -0.42, -0.4)], 0.032, rubber)
for x in (-0.2, 0.2):
    cylinder((x, -0.42, -0.47), 0.06, 0.12, rubber)

# calculator casing
box((0, -0.3, 0.35), (2.05, 0.28, 1.5), side, 0.1, segments=8)
box((0, -0.5, 0.35), (2.1, 0.32, 1.55), casing, 0.13, segments=10)
FY = -0.66
box((0, FY, 0.6), (1.6, 0.05, 0.66), bezel, 0.022)
box((0, FY - 0.022, 0.6), (1.42, 0.02, 0.48), lcd, 0.008)
SEGMENTS = {
    "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc",
    "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg",
}
DY = FY - 0.034


def digit(char, x, z, w, h):
    t = w * 0.17
    places = {
        "a": (0, h / 2, 0), "g": (0, 0, 0), "d": (0, -h / 2, 0),
        "f": (-w / 2, h / 4, 1), "b": (w / 2, h / 4, 1), "e": (-w / 2, -h / 4, 1), "c": (w / 2, -h / 4, 1),
    }
    for name in SEGMENTS[char]:
        dx, dz, upright = places[name]
        size = (t, 0.004, h / 2 - t * 1.15) if upright else (w - t * 1.15, 0.004, t)
        box((x + dx, DY, z + dz), size, ink)


for index, char in enumerate("024718"):
    digit(char, -0.6 + index * 0.158, 0.64, 0.095, 0.21)
text = bpy.data.curves.new("unit", "FONT")
text.body = "kWh"
text.size = 0.13
text.extrude = 0.001
unit = bpy.data.objects.new("unit", text)
unit.location = (0.375, DY, 0.535)
unit.rotation_euler = (math.pi / 2, 0, 0)
bpy.context.collection.objects.link(unit)
text.materials.append(ink)
for index in range(9):
    box((-0.6 + index * 0.075, DY, 0.43), (0.055, 0.004, 0.035), ink)

cylinder((0.62, FY, -0.08), 0.13, 0.06, teal, "y", 0.02)
box((-0.45, FY + 0.005, -0.08), (0.7, 0.015, 0.09), teal, 0.007)
cylinder((0.3, FY, -0.08), 0.03, 0.03, red, "y")
for x in (-0.93, 0.93):
    for z in (1.0, -0.3):
        cylinder((x, FY, z), 0.035, 0.012, steel, "y")

area_light((-3.2, -4.5, 4.2), (0, 0, 0), 3.0, 420, (1.0, 0.97, 0.93))
area_light((4.2, -3.6, 1.4), (0, 0, 0), 2.6, 170, (0.9, 0.95, 1.0))
area_light((0, -4.5, -3.8), (0, 0, -0.6), 2.5, 60, (1, 1, 1))
camera((1.5, -8.6, 1.0), (0.0, -0.1, -0.08), 65)
render(out)
