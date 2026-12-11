"""2.5D camera shot in Blender: one still + its depth map -> a displaced card filmed by a real lens camera.

Run:  blender -b -P pipeline/blender/cam25d.py -- <still.png> <depth.png> <shot.json> <out_dir>
shot.json: {"seconds": 3, "lens": 32, "fstop": 2.8, "depth": 0.35,
            "keys": [{"t": 0, "cam": [u, v, dist], "look": [u, v], "focus": [u, v]}, ...]}
u, v = position in the picture (0..1, v from the top); dist = camera distance from the card in card widths.
At 32 mm the full 9:16 card fills the frame at dist 0.89; stay below that and keep u, v within
0.5 +- 0.5*(1 - dist/0.89) or the card edge shows (a 2.5D move can only travel inside the picture).
Camera position and aim are interpolated smoothly (Bezier) between keys, so the move never stops.
"""
import json
import math
import pathlib
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
still, depth, spec_path, out = argv[0], argv[1], argv[2], pathlib.Path(argv[3])
spec = json.loads(pathlib.Path(spec_path).read_text())
FPS = 24
W = 0.9  # card width in metres (small scale = real shallow depth of field at f/2.8)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
img = bpy.data.images.load(still)
dimg = bpy.data.images.load(depth)
dimg.colorspace_settings.name = "Non-Color"
iw, ih = img.size
H = W * ih / iw
dw, dh = dimg.size
dpx = list(dimg.pixels)  # RGBA floats, rows from the bottom


def depth_at(u, v):
    x = min(dw - 1, max(0, int(u * dw)))
    y = min(dh - 1, max(0, int((1 - v) * dh)))
    return dpx[(y * dw + x) * 4]


def pt(u, v, lift=None):
    z = spec.get("depth", 0.35) * W * (depth_at(u, v) if lift is None else lift)
    return Vector(((u - 0.5) * W, (0.5 - v) * H, z))


# displaced card
bpy.ops.mesh.primitive_grid_add(x_subdivisions=360, y_subdivisions=int(360 * H / W), size=1, calc_uvs=True)
card = bpy.context.object
card.scale = (W, H, 1)
tex = bpy.data.textures.new("depth", "IMAGE")
tex.image = dimg
tex.extension = "EXTEND"
mod = card.modifiers.new("disp", "DISPLACE")
mod.texture, mod.texture_coords, mod.direction = tex, "UV", "Z"
mod.mid_level, mod.strength = 0.0, spec.get("depth", 0.35) * W
mat = bpy.data.materials.new("still")
mat.use_nodes = True
nt = mat.node_tree
nt.nodes.clear()
ti = nt.nodes.new("ShaderNodeTexImage")
ti.image, ti.interpolation, ti.extension = img, "Cubic", "EXTEND"
em = nt.nodes.new("ShaderNodeEmission")
outn = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(ti.outputs["Color"], em.inputs["Color"])
nt.links.new(em.outputs["Emission"], outn.inputs["Surface"])
card.data.materials.append(mat)

# camera, aim target and focus target
cam_d = bpy.data.cameras.new("cam")
cam_d.lens = spec.get("lens", 32)
cam_d.sensor_fit, cam_d.sensor_width = "HORIZONTAL", 36
cam_d.dof.use_dof = True
cam_d.dof.aperture_fstop = spec.get("fstop", 2.8)
cam_d.clip_start = 0.01
cam = bpy.data.objects.new("cam", cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
aim = bpy.data.objects.new("aim", None)
foc = bpy.data.objects.new("focus", None)
for o in (aim, foc):
    sc.collection.objects.link(o)
cam_d.dof.focus_object = foc

frames = int(round(spec.get("seconds", 3) * FPS))
for k in spec["keys"]:
    f = 1 + int(round(k["t"] * (frames - 1)))
    u, v, dist = k["cam"]
    base = pt(u, v, lift=0)
    cam.location = base + Vector((0, 0, dist * W))
    if "tilt" in k:  # move the camera below/above its aim point for a low/high angle
        cam.location.y -= k["tilt"] * W
    cam.keyframe_insert("location", frame=f)
    aim.location = pt(*k["look"])
    aim.keyframe_insert("location", frame=f)
    # aim with plain tilt angles (picture-up stays +Y). to_track_quat / Track-To give Euler jumps when looking
    # straight down at the card, which made the camera spin between keys.
    d = aim.location - cam.location
    cam.rotation_euler = (math.atan2(d.y, -d.z), -math.atan2(d.x, -d.z), math.radians(k.get("roll", 0)))
    cam.keyframe_insert("rotation_euler", frame=f)
    foc.location = pt(*k.get("focus", k["look"]))
    foc.keyframe_insert("location", frame=f)
for o in (cam, aim, foc):
    for fc in o.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"

sc.frame_start, sc.frame_end = 1, frames
sc.render.fps = FPS
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = spec.get("samples", 32)
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 0
sc.view_settings.view_transform = "Standard"
sc.render.resolution_x, sc.render.resolution_y = spec.get("res", [720, 1280])
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.render.filepath = str(out / "f_")
out.mkdir(parents=True, exist_ok=True)
bpy.ops.render.render(animation=True)
print("rendered", frames, "frames to", out, flush=True)
