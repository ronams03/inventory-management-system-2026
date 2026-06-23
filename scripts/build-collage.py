#!/usr/bin/env python3
"""Build a 3x3 collage of StockPilot screenshots for the README."""

from PIL import Image, ImageDraw, ImageFont
import os

SCREENSHOTS_DIR = "/home/z/my-project/screenshots"
OUTPUT = "/home/z/my-project/public/readme-collage.png"

# Each shot will be scaled to this size (16:10 to match 1440x900)
CELL_W, CELL_H = 800, 500
COLS, ROWS = 3, 3
GAP = 18  # gap between cells
PAD = 36  # outer padding
HEADER_H = 64  # space for the label bar above each cell

# Total canvas size
CANVAS_W = COLS * CELL_W + (COLS - 1) * GAP + 2 * PAD
CANVAS_H = ROWS * (CELL_H + HEADER_H) + (ROWS - 1) * GAP + 2 * PAD

# Cold-blueish dark background to match the app's theme (matches oklch dark bg)
BG_COLOR = (27, 32, 50)  # ~ oklch(0.17 0.02 258)
LABEL_BG = (38, 45, 68)  # ~ sidebar accent
LABEL_TEXT = (235, 240, 252)  # near-white
ACCENT = (96, 145, 255)  # primary blue

shots = [
    ("01-dashboard.png", "Dashboard"),
    ("02-products.png", "Products"),
    ("03-inventory.png", "Inventory"),
    ("04-categories.png", "Categories"),
    ("05-suppliers.png", "Suppliers"),
    ("06-warehouses.png", "Warehouses"),
    ("07-orders.png", "Orders"),
    ("08-profile.png", "Profile"),
    ("09-settings.png", "Settings"),
]

# Try to load a nice font; fall back to default
def load_font(size):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/TTF/DejaVuSans-Bold.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

label_font = load_font(26)

canvas = Image.new("RGB", (CANVAS_W, CANVAS_H), BG_COLOR)
draw = ImageDraw.Draw(canvas)

for idx, (fname, label) in enumerate(shots):
    row = idx // COLS
    col = idx % COLS
    x = PAD + col * (CELL_W + GAP)
    y = PAD + row * (CELL_H + HEADER_H + GAP)

    # Label bar
    bar_rect = [x, y, x + CELL_W, y + HEADER_H]
    draw.rounded_rectangle(bar_rect, radius=10, fill=LABEL_BG)
    # Accent dot
    dot_cx = x + 22
    dot_cy = y + HEADER_H // 2
    draw.ellipse([dot_cx - 6, dot_cy - 6, dot_cx + 6, dot_cy + 6], fill=ACCENT)
    # Label text
    draw.text((x + 40, y + 18), label, font=label_font, fill=LABEL_TEXT)

    # Load + resize screenshot
    img_path = os.path.join(SCREENSHOTS_DIR, fname)
    img = Image.open(img_path).convert("RGB")
    img = img.resize((CELL_W, CELL_H), Image.LANCZOS)

    # Paste with rounded corners mask
    img_y = y + HEADER_H
    mask = Image.new("L", (CELL_W, CELL_H), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([0, 0, CELL_W - 1, CELL_H - 1], radius=12, fill=255)
    canvas.paste(img, (x, img_y), mask)

    # Subtle border ring around the screenshot
    draw.rounded_rectangle(
        [x, img_y, x + CELL_W - 1, img_y + CELL_H - 1],
        radius=12,
        outline=(60, 70, 100),
        width=1,
    )

canvas.save(OUTPUT, "PNG", optimize=True)
print(f"Collage saved: {OUTPUT}")
print(f"Size: {CANVAS_W}x{CANVAS_H}")
