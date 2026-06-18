"""Generate PWA icons (blue rounded square + white checkmark) using Pillow."""
from PIL import Image, ImageDraw

BLUE = (37, 99, 235, 255)   # #2563eb
WHITE = (255, 255, 255, 255)


def draw_check(draw, S, pad_ratio):
    """Draw a centered white checkmark scaled to size S."""
    w = max(2, int(S * 0.085))
    # checkmark points as fractions of S
    pts = [(0.30, 0.52), (0.44, 0.66), (0.71, 0.35)]
    px = [(x * S, y * S) for x, y in pts]
    draw.line(px, fill=WHITE, width=w, joint="curve")
    r = w / 2
    for (x, y) in px:  # rounded caps
        draw.ellipse([x - r, y - r, x + r, y + r], fill=WHITE)


def make(size, rounded=True, maskable=False):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable or not rounded:
        d.rectangle([0, 0, size, size], fill=BLUE)
    else:
        radius = int(size * 0.22)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=BLUE)
    draw_check(d, size, 0)
    return img


make(192).save("icon-192.png")
make(512).save("icon-512.png")
make(512, maskable=True).save("icon-maskable-512.png")
make(180, rounded=False).save("apple-touch-icon.png")
make(32).save("favicon-32.png")
print("Icons generated: 192, 512, maskable-512, apple-touch-180, favicon-32")
