"""App Image: a living room on a winter evening with a panel radiator under the window.

A 3D render, not a photo. Every shape is modelled in this file.
  python -m venv .venv && .venv/bin/pip install bpy
  .venv/bin/python tools/artwork/app_image.py app-image.png [samples] [scale]
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
from scene_common import (  # noqa: E402
    area_light, box, camera, cylinder, grid, material, mesh, render, reset, tube,
)

out = os.path.abspath(sys.argv[1])
samples = int(sys.argv[2]) if len(sys.argv) > 2 else 400
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
scene = reset(int(1000 * scale), int(700 * scale), samples)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.45
rng = random.Random(4)

# --- materials ---------------------------------------------------------------
wall = material("wall", (0.72, 0.68, 0.61), 0.9, bump=0.12, bump_scale=90)
white = material("white", (0.86, 0.85, 0.82), 0.35)
enamel = material("enamel", (0.88, 0.88, 0.86), 0.22, Coat_Weight=0.4)
dark = material("dark", (0.03, 0.03, 0.03), 0.6)
chrome = material("chrome", (0.75, 0.75, 0.75), 0.18, 1.0)
brass = material("brass", (0.72, 0.48, 0.2), 0.28, 1.0)
sofa_cloth = material("sofa", (0.02, 0.15, 0.135), 0.92, bump=0.5, bump_scale=420, Sheen_Weight=0.5)
rust_cloth = material("rust", (0.56, 0.17, 0.05), 0.92, bump=0.5, bump_scale=380, Sheen_Weight=0.4)
cream_cloth = material("cream", (0.76, 0.66, 0.5), 0.95, bump=0.7, bump_scale=240, Sheen_Weight=0.4)
rug_cloth = material("rug", (0.66, 0.56, 0.43), 1.0, bump=1.0, bump_scale=130, Sheen_Weight=0.4)
linen = material("linen", (0.82, 0.74, 0.62), 0.9, bump=0.3, bump_scale=300, Transmission_Weight=0.12)
leaf = material("leaf", (0.035, 0.14, 0.035), 0.4, Coat_Weight=0.2)
terracotta = material("terracotta", (0.5, 0.19, 0.09), 0.85, bump=0.2, bump_scale=60)
soil = material("soil", (0.03, 0.018, 0.01), 1.0, bump=1.0, bump_scale=80)
oak = material("oak", (0.4, 0.22, 0.1), 0.45)
ceramic = material("ceramic", (0.05, 0.3, 0.27), 0.25, Coat_Weight=0.5)
snow = material("snow", (0.85, 0.9, 1.0), 0.8, bump=0.3, bump_scale=3)
fir = material("fir", (0.012, 0.045, 0.03), 0.9)
glow = material("glow", (1, 0.6, 0.3), Emission_Color=(1.0, 0.55, 0.22), Emission_Strength=9.0)
flame = material("flame", (1, 0.6, 0.2), Emission_Color=(1.0, 0.5, 0.13), Emission_Strength=40.0)


def floor_material():
    mat = material("floor", (0.4, 0.22, 0.1), 0.38)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    coord = nodes.new("ShaderNodeTexCoord")
    planks = nodes.new("ShaderNodeTexBrick")
    planks.inputs["Color1"].default_value = (0.36, 0.19, 0.085, 1)
    planks.inputs["Color2"].default_value = (0.5, 0.29, 0.14, 1)
    planks.inputs["Mortar"].default_value = (0.05, 0.025, 0.012, 1)
    planks.inputs["Scale"].default_value = 1.0
    planks.inputs["Brick Width"].default_value = 1.7
    planks.inputs["Row Height"].default_value = 0.16
    planks.inputs["Mortar Size"].default_value = 0.0025
    planks.offset = 0.37
    links.new(coord.outputs["Object"], planks.inputs["Vector"])
    stretch = nodes.new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (1.4, 26, 1)
    grain = nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 3.0
    grain.inputs["Detail"].default_value = 8
    links.new(coord.outputs["Object"], stretch.inputs["Vector"])
    links.new(stretch.outputs["Vector"], grain.inputs["Vector"])
    ramp = nodes.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = 0.3
    ramp.inputs["From Max"].default_value = 0.7
    ramp.inputs["To Min"].default_value = 0.55
    ramp.inputs["To Max"].default_value = 1.15
    links.new(grain.outputs[0], ramp.inputs["Value"])
    mix = nodes.new("ShaderNodeVectorMath")
    mix.operation = "SCALE"
    links.new(planks.outputs["Color"], mix.inputs[0])
    links.new(ramp.outputs["Result"], mix.inputs["Scale"])
    links.new(mix.outputs["Vector"], bsdf.inputs["Base Color"])
    return mat


# --- room --------------------------------------------------------------------
WX, WW, WZ, WH = -0.75, 1.7, 0.95, 1.35  # window: centre x, width, sill height, height
floor = grid("floor", 1, 1, lambda u, v: (-5 + 10 * u, -7 + 7.02 * v, 0), floor_material())
left, right, top = WX - WW / 2, WX + WW / 2, WZ + WH
box(((-5 + left) / 2, 0.15, 1.5), (left + 5, 0.3, 3), wall)
box(((right + 5) / 2, 0.15, 1.5), (5 - right, 0.3, 3), wall)
box((WX, 0.15, WZ / 2), (WW, 0.3, WZ), wall)
box((WX, 0.15, (top + 3) / 2), (WW, 0.3, 3 - top), wall)
box((0, -3.5, 3.05), (10, 7.6, 0.1), white)
box((-3.6, -3.5, 1.5), (0.1, 7.6, 3), wall)
box((5, -3.5, 1.5), (0.1, 7.6, 3), wall)
box((0, -7, 1.5), (10, 0.1, 3), wall)
box((0, -0.012, 0.06), (10, 0.024, 0.12), white, 0.004)
# window frame, bars and sill
for x in (left + 0.035, right - 0.035, WX):
    box((x, 0.17, WZ + WH / 2), (0.07 if x != WX else 0.075, 0.08, WH), white, 0.008)
for z in (WZ + 0.035, top - 0.035):
    box((WX, 0.17, z), (WW - 0.02, 0.074, 0.07), white, 0.006)
for x in ((left + WX) / 2, (right + WX) / 2):
    box((x, 0.17, WZ + WH * 0.68), (WW / 2, 0.04, 0.03), white, 0.005)
box((WX, 0.03, WZ - 0.02), (WW + 0.16, 0.36, 0.04), white, 0.01)

# --- outside -----------------------------------------------------------------
sky = scene.world.node_tree
background = sky.nodes["Background"]
coord = sky.nodes.new("ShaderNodeTexCoord")
split = sky.nodes.new("ShaderNodeSeparateXYZ")
ramp = sky.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.0
ramp.color_ramp.elements[0].color = (0.75, 0.42, 0.34, 1)
ramp.color_ramp.elements[1].position = 0.4
ramp.color_ramp.elements[1].color = (0.08, 0.17, 0.42, 1)
middle = ramp.color_ramp.elements.new(0.12)
middle.color = (0.34, 0.36, 0.58, 1)
sky.links.new(coord.outputs["Generated"], split.inputs[0])
sky.links.new(split.outputs["Z"], ramp.inputs[0])
sky.links.new(ramp.outputs[0], background.inputs[0])
background.inputs[1].default_value = 1.5
grid("ground", 60, 60, lambda u, v: (
    -30 + 60 * u, 0.4 + 60 * v,
    -0.25 + 0.35 * math.sin(u * 17) * math.sin(v * 11 + 1) + 1.6 * v), snow)
for index in range(34):
    x, y = -22 + index * 1.15 + rng.uniform(-0.5, 0.5), rng.uniform(17, 34)
    height = rng.uniform(2.8, 5.6)
    for layer in range(11):
        part = layer / 11
        radius = height * 0.25 * (1 - part) ** 0.85 + 0.03
        base = 0.2 + 0.03 * y + height * (0.08 + part * 0.86)
        # Ragged branches: every other point is shorter and hangs a little lower.
        for mat, lift, shrink in ((fir, 0, 1.0), (snow, 0.03, 0.8)):
            points = 26
            ring = []
            for k in range(points):
                reach = radius * shrink * (1 if k % 2 else 0.62) * rng.uniform(0.8, 1.15)
                angle = 2 * math.pi * k / points
                ring.append((reach * math.cos(angle), reach * math.sin(angle), rng.uniform(-0.06, 0.03)))
            tip = [(0, 0, height * 0.17)]
            mesh("branches", ring + tip, [(k, (k + 1) % points, points) for k in range(points)],
                 mat, False, (x, y, base + lift))
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.013, segments=10, ring_count=6, location=(0, 50, 50))
flake = bpy.context.object.data
flake.materials.append(material("flake", (1, 1, 1), Emission_Color=(0.8, 0.88, 1.0), Emission_Strength=0.7))
for _ in range(330):
    obj = bpy.data.objects.new("flake", flake)
    y = rng.uniform(0.6, 5)
    obj.location = (rng.uniform(-1.9 - y * 0.6, 0.7 + y * 0.2), y, rng.uniform(0.6, 3.2))
    size = rng.uniform(0.6, 1.5)
    obj.scale = (size, size, size)
    bpy.context.collection.objects.link(obj)

# --- radiator ----------------------------------------------------------------
RW, RH, RZ, RY = 1.3, 0.56, 0.17, -0.13
rl = WX - RW / 2


def ribs(u, v):
    phase = (u * 26) % 1.0
    ramp_ = min(max((abs(phase - 0.5) - 0.2) / 0.12, 0), 1)
    edge = min(1.0, min(v, 1 - v) / 0.07, min(u, 1 - u) / 0.02)
    return rl + RW * u, RY - 0.01 + 0.011 * ramp_ * edge, RZ + RH * v


grid("panel", 520, 40, ribs, enamel)
grid("panel-back", 1, 1, lambda u, v: (rl + RW * u, RY + 0.012, RZ + RH * v), enamel)
box((WX, -0.045, RZ + RH / 2), (RW, 0.012, RH), enamel, 0.004)
for x in (rl - 0.004, rl + RW + 0.004):
    box((x, (RY - 0.045) / 2, RZ + RH / 2), (0.012, 0.115, RH + 0.012), enamel, 0.004)
for index in range(44):
    box((rl + RW * (index + 0.5) / 44, -0.09, RZ + RH + 0.002), (0.016, 0.085, 0.006), enamel)
for y in (RY - 0.008, -0.045):
    box((WX, y, RZ + RH + 0.003), (RW, 0.012, 0.016), enamel, 0.004)
box((WX, -0.09, RZ + RH - 0.03), (RW - 0.03, 0.07, 0.01), dark)
# thermostatic valve and pipes
vx = rl + RW
cylinder((vx + 0.035, -0.085, RZ + RH - 0.06), 0.012, 0.07, chrome, "x")
cylinder((vx + 0.075, -0.085, RZ + RH - 0.06), 0.02, 0.035, chrome, "x")
cylinder((vx + 0.135, -0.085, RZ + RH - 0.06), 0.027, 0.085, white, "x", 0.006)
cylinder((vx + 0.1, -0.085, RZ + RH - 0.06), 0.0275, 0.008, rust_cloth, "x")
cylinder((vx + 0.075, -0.085, (RZ + RH - 0.06) / 2), 0.009, RZ + RH - 0.06, chrome)
cylinder((vx + 0.02, -0.085, RZ + 0.05), 0.012, 0.05, chrome, "x")
cylinder((vx + 0.04, -0.085, (RZ + 0.05) / 2), 0.009, RZ + 0.05, chrome)

# --- curtains ----------------------------------------------------------------
cylinder((WX, -0.1, top + 0.17), 0.012, WW + 1.1, brass, "x")
for x0, x1 in ((left - 0.46, left - 0.02), (right + 0.02, right + 0.46)):
    grid("curtain", 160, 40, lambda u, v, a=x0, b=x1: (
        a + (b - a) * u + 0.012 * math.sin(u * 30 + v * 3),
        -0.1 + (0.034 + 0.01 * (1 - v)) * math.sin(u * 2 * math.pi * 6.5 + 0.5 * math.sin(v * 4)),
        0.02 + (top + 0.14) * v), linen)


# --- sofa --------------------------------------------------------------------
def pillow(center, size, mat, rot=(0, 0, 0), power=0.42, puff=1.0):
    n = 48

    def shape(sign):
        def point(u, v):
            a, b = 2 * u - 1, 2 * v - 1
            thick = max((1 - a ** 4) * (1 - b ** 4), 0) ** power * puff
            pinch = 1 - 0.07 * (1 - a * a) * abs(b) ** 6 - 0.07 * (1 - b * b) * abs(a) ** 6
            return a * size[0] / 2 * pinch, sign * thick * size[1] / 2, b * size[2] / 2 * pinch
        return point
    for sign in (-1, 1):
        obj = grid("pillow", n, n, shape(sign), mat)
        obj.location = center
        obj.rotation_euler = rot


SX = 1.9
box((SX, -0.62, 0.24), (2.1, 0.9, 0.2), sofa_cloth, 0.05)
box((SX, -0.24, 0.53), (2.1, 0.2, 0.62), sofa_cloth, 0.08)
box((SX - 1.07, -0.62, 0.37), (0.19, 0.94, 0.46), sofa_cloth, 0.08)
for offset in (-0.49, 0.49):
    box((SX + offset, -0.68, 0.42), (0.95, 0.8, 0.18), sofa_cloth, 0.065)
    box((SX + offset, -0.41, 0.68), (0.92, 0.2, 0.44), sofa_cloth, 0.09, (-0.16, 0, 0))
pillow((SX - 0.7, -0.62, 0.72), (0.46, 0.2, 0.46), rust_cloth, (-0.3, 0.08, 0.2))
pillow((SX - 0.33, -0.66, 0.69), (0.42, 0.18, 0.42), cream_cloth, (-0.35, -0.12, -0.12))
for x in (SX - 1.05, SX + 0.9):
    for y in (-0.28, -0.98):
        cylinder((x, y, 0.07), 0.018, 0.14, oak)

# --- rug, table, mug, candles ------------------------------------------------
box((0.55, -1.75, 0.012), (2.6, 1.5, 0.024), rug_cloth, 0.01)
TX, TY = 0.62, -1.5
cylinder((TX, TY, 0.4), 0.36, 0.03, oak, bevel=0.008, vertices=128)
for angle in (0.5, 2.6, 4.7):
    tube([(TX + 0.12 * math.cos(angle), TY + 0.12 * math.sin(angle), 0.39),
          (TX + 0.22 * math.cos(angle), TY + 0.22 * math.sin(angle), 0.2),
          (TX + 0.3 * math.cos(angle), TY + 0.3 * math.sin(angle), 0.02)], 0.013, oak)


def lathe(profile, mat, location):
    count = len(profile) - 1
    obj = grid("lathe", 72, count, lambda u, v: (
        profile[round(v * count)][0] * math.cos(2 * math.pi * u),
        profile[round(v * count)][0] * math.sin(2 * math.pi * u),
        profile[round(v * count)][1]), mat)
    obj.location = location
    return obj


mug = [(0.0, 0), (0.034, 0), (0.04, 0.006), (0.042, 0.02), (0.042, 0.085), (0.04, 0.09), (0.037, 0.085), (0.036, 0.02), (0, 0.012)]
lathe(mug, ceramic, (TX - 0.12, TY - 0.06, 0.416))
tube([(TX - 0.08, TY - 0.06, 0.49), (TX - 0.035, TY - 0.06, 0.485), (TX - 0.035, TY - 0.06, 0.445), (TX - 0.08, TY - 0.06, 0.44)], 0.006, ceramic)
box((TX + 0.12, TY - 0.02, 0.428), (0.2, 0.15, 0.024), cream_cloth, 0.004, (0, 0, 0.3))
box((TX + 0.12, TY - 0.02, 0.451), (0.18, 0.13, 0.02), ceramic, 0.004, (0, 0, 0.12))
wax = material("wax", (0.85, 0.78, 0.65), 0.5, Subsurface_Weight=0.4)
for x, height in ((WX - 0.52, 0.13), (WX - 0.42, 0.09), (WX - 0.33, 0.06)):
    cylinder((x, -0.02, WZ + height / 2), 0.026, height, wax)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.007, location=(x, -0.02, WZ + height + 0.017))
    bpy.context.object.scale = (1, 1, 2.1)
    bpy.context.object.data.materials.append(flame)


# --- plants ------------------------------------------------------------------
def blade(length, width, bend, mat):
    def point(u, v):
        s = 2 * u - 1
        w = width * math.sin(math.pi * min(v * 0.97 + 0.03, 1)) ** 0.75 * (1 - 0.35 * v)
        drop = bend * v * v
        return s * w, length * v * math.cos(drop * 0.7), length * v * math.sin(0.5 - drop) + 0.18 * w * s * s
    return grid("leaf", 10, 18, point, mat)


def plant(base, count, height, size, seed):
    local = random.Random(seed)
    for index in range(count):
        angle = index * 2.4 + local.uniform(-0.3, 0.3)
        rise = height * (0.45 + 0.55 * (1 - index / count)) * local.uniform(0.9, 1.1)
        reach = 0.06 + 0.24 * (index / count) * height
        tip = (base[0] + reach * math.cos(angle), base[1] + reach * math.sin(angle), base[2] + rise)
        tube([base, (base[0] + reach * 0.25 * math.cos(angle), base[1] + reach * 0.25 * math.sin(angle), base[2] + rise * 0.6), tip],
             0.004 + 0.002 * size, leaf)
        obj = blade(size * local.uniform(0.8, 1.15), size * 0.27, local.uniform(0.7, 1.3), leaf)
        obj.location = tip
        obj.rotation_euler = (local.uniform(-0.1, 0.25), local.uniform(-0.2, 0.2), angle - math.pi / 2)


pot = [(0, 0), (0.12, 0), (0.125, 0.01), (0.165, 0.27), (0.18, 0.272), (0.182, 0.32), (0.165, 0.322), (0.155, 0.28), (0, 0.275)]
lathe(pot, terracotta, (-2.2, -0.55, 0))
cylinder((-2.2, -0.55, 0.275), 0.155, 0.02, soil)
plant((-2.2, -0.55, 0.28), 17, 0.95, 0.36, 3)
small = [(r * 0.42, z * 0.42) for r, z in pot]
lathe(small, ceramic, (WX + 0.55, -0.02, WZ))
plant((WX + 0.55, -0.02, WZ + 0.11), 13, 0.2, 0.12, 9)

# --- wall thermostat ----------------------------------------------------------
cylinder((1.62, -0.012, 1.5), 0.06, 0.024, white, "y", 0.006)
ring = material("ring", (0.0, 0.3, 0.26), Emission_Color=(0.05, 0.75, 0.62), Emission_Strength=1.6)
cylinder((1.62, -0.0245, 1.5), 0.047, 0.003, ring, "y", 0.0005)
cylinder((1.62, -0.026, 1.5), 0.038, 0.004, white, "y", 0.001)

# --- floor lamp --------------------------------------------------------------
LX, LY = 0.72, -0.22
cylinder((LX, LY, 0.012), 0.13, 0.024, brass)
cylinder((LX, LY, 0.75), 0.009, 1.5, brass)
shade = material("shade", (0.85, 0.7, 0.5), 0.9, Transmission_Weight=0.0,
                 Emission_Color=(1.0, 0.58, 0.27), Emission_Strength=1.7)
lathe([(0.19, 0.0), (0.14, 0.25), (0.138, 0.25), (0.188, 0.0)], shade, (LX, LY, 1.42))
bulb = bpy.data.lights.new("bulb", "POINT")
bulb.energy = 26
bulb.color = (1.0, 0.62, 0.32)
bulb.shadow_soft_size = 0.05
lamp = bpy.data.objects.new("bulb", bulb)
lamp.location = (LX, LY, 1.52)
bpy.context.collection.objects.link(lamp)

# --- light and camera --------------------------------------------------------
area_light((2.6, -4.6, 2.7), (0, -0.6, 0.4), 2.2, 75, (1.0, 0.86, 0.7))
area_light((-2.6, -4.4, 2.6), (-0.8, 0, 0.5), 1.8, 38, (1.0, 0.88, 0.75))
area_light((WX, 0.75, 1.9), (WX, -1.6, 0.2), 1.6, 40, (0.55, 0.7, 1.0)).visible_camera = False
camera((-0.2, -4.6, 1.2), (-0.03, 0, 0.98), 36, focus=4.6, fstop=2.2)
render(out)
