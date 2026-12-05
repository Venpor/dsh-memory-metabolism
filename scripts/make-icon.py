from PIL import Image, ImageDraw
import math

W = H = 180
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

# Rounded dark panel.
draw.rounded_rectangle((6, 6, W - 6, H - 6), radius=38, fill=(10, 16, 30, 255), outline=(60, 80, 120, 255), width=2)

# Subtle corner glows.
glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
for i in range(40, 0, -1):
    a = int(22 * (i / 40) ** 2)
    gd.ellipse((10 - i, 10 - i, 70 + i, 70 + i), fill=(34, 211, 238, a))
    gd.ellipse((W - 70 - i, H - 70 - i, W - 10 + i, H - 10 + i), fill=(168, 85, 247, a))
img = Image.alpha_composite(img, glow)
draw = ImageDraw.Draw(img)

# Network nodes.
nodes = [(48, 112), (78, 72), (112, 96), (138, 54), (104, 132)]
edges = [(0, 1), (1, 2), (2, 3), (2, 4), (1, 4), (0, 4)]
for a, b in edges:
    draw.line((nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1]), fill=(99, 102, 241, 150), width=3)

# Wave through the memory.
points = []
for x in range(30, 151):
    y = 96 + 16 * math.sin((x - 30) / 14.0) * math.exp(-((x - 90) / 80.0) ** 2)
    points.append((x, y))
draw.line(points, fill=(34, 211, 238, 210), width=3)

for i, (x, y) in enumerate(nodes):
    r = 8 if i in (1, 2) else 6
    color = (34, 211, 238, 255) if i % 2 == 0 else (168, 85, 247, 255)
    draw.ellipse((x - r, y - r, x + r, y + r), fill=color, outline=(230, 240, 255, 220), width=2)

img.save(r"D:/work/ICT2DSH/plugin-memory-metabolism/assets/icon-180.png", "PNG", optimize=True)
print("icon written")
