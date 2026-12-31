"""Shared helpers for the Blender scenes in this folder (all shapes are modelled here)."""
import math

import bpy


def reset(width, height, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.seed = 7
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.image_settings.file_format = "PNG"
    scene.world = bpy.data.worlds.new("world")
    scene.world.use_nodes = True
    return scene


def material(name, color, rough=0.5, metal=0.0, bump=0.0, bump_scale=200.0, **inputs):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    for key, value in inputs.items():
        socket = bsdf.inputs[key.replace("_", " ")]
        socket.default_value = (*value, 1) if isinstance(value, tuple) else value
    if bump:
        coord = nodes.new("ShaderNodeTexCoord")
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = bump_scale
        noise.inputs["Detail"].default_value = 6
        node = nodes.new("ShaderNodeBump")
        node.inputs["Strength"].default_value = bump
        node.inputs["Distance"].default_value = 0.004
        links.new(coord.outputs["Object"], noise.inputs["Vector"])
        links.new(noise.outputs[0], node.inputs["Height"])
        links.new(node.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def finish(obj, mat, smooth=True):
    if mat:
        obj.data.materials.append(mat)
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    return obj


def box(center, size, mat, bevel=0.0, rot=(0, 0, 0), segments=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center, rotation=rot)
    obj = bpy.context.object
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "NONE"
        obj.modifiers.new("normals", "WEIGHTED_NORMAL").keep_sharp = False
    return finish(obj, mat, smooth=bool(bevel))


def cylinder(center, radius, depth, mat, axis="z", bevel=0.0, vertices=64):
    rot = {"z": (0, 0, 0), "x": (0, math.pi / 2, 0), "y": (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(radius=radius, depth=depth, location=center, rotation=rot, vertices=vertices)
    obj = bpy.context.object
    mod = obj.modifiers.new("bevel", "BEVEL")
    mod.width = bevel or min(radius, depth) * 0.04
    mod.segments = 3
    mod.limit_method = "ANGLE"
    obj.modifiers.new("normals", "WEIGHTED_NORMAL")
    return finish(obj, mat)


def mesh(name, verts, faces, mat, smooth=True, location=(0, 0, 0)):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    obj.location = location
    bpy.context.collection.objects.link(obj)
    return finish(obj, mat, smooth)


def grid(name, columns, rows, point, mat):
    """Surface from point(u, v) with u, v in 0..1."""
    verts = [point(i / columns, j / rows) for j in range(rows + 1) for i in range(columns + 1)]
    step = columns + 1
    faces = [
        (j * step + i, j * step + i + 1, (j + 1) * step + i + 1, (j + 1) * step + i)
        for j in range(rows) for i in range(columns)
    ]
    return mesh(name, verts, faces, mat)


def tube(points, radius, mat):
    curve = bpy.data.curves.new("tube", "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 8
    curve.use_fill_caps = True
    spline = curve.splines.new("NURBS")
    spline.points.add(len(points) - 1)
    for target, co in zip(spline.points, points):
        target.co = (*co, 1)
    spline.use_endpoint_u = True
    spline.order_u = 3
    curve.resolution_u = 16
    obj = bpy.data.objects.new("tube", curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


def area_light(location, target, size, energy, color):
    data = bpy.data.lights.new("area", "AREA")
    data.size = size
    data.energy = energy
    data.color = color
    obj = bpy.data.objects.new("area", data)
    obj.location = location
    bpy.context.collection.objects.link(obj)
    aim(obj, target)
    return obj


def aim(obj, target):
    from mathutils import Vector

    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def camera(location, target, lens, focus=None, fstop=2.8):
    data = bpy.data.cameras.new("camera")
    data.lens = lens
    obj = bpy.data.objects.new("camera", data)
    obj.location = location
    bpy.context.collection.objects.link(obj)
    aim(obj, target)
    if focus is not None:
        data.dof.use_dof = True
        data.dof.focus_distance = focus
        data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = obj
    return obj


def render(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
