#!/usr/bin/env python3
from PIL import Image, ImageDraw, ImageFont
import os

# Create icons with the Mermaid accent color
base_color = (26, 140, 110)  # #1a8c6e
white = (255, 255, 255)

sizes = [
    (192, 'icon-192.png'),
    (512, 'icon-512.png'),
    (192, 'icon-192-maskable.png'),
    (512, 'icon-512-maskable.png'),
    (96, 'icon-96.png'),
]

script_dir = os.path.dirname(os.path.abspath(__file__))

for size, filename in sizes:
    # Create a new image with the accent color
    img = Image.new('RGB', (size, size), base_color)
    draw = ImageDraw.Draw(img)

    # Try to use a nice font, fall back to default
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", int(size * 0.4))
    except:
        try:
            font = ImageFont.truetype("C:\\Windows\\Fonts\\arial.ttf", int(size * 0.4))
        except:
            font = ImageFont.load_default()

    # Draw "M" for Mermaid
    text = "M"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]

    x = (size - text_width) // 2
    y = (size - text_height) // 2 - int(size * 0.05)

    draw.text((x, y), text, fill=white, font=font)

    # Save
    filepath = os.path.join(script_dir, filename)
    img.save(filepath, 'PNG')
    print(f"[+] Created {filename}")

print("\n[+] All icons generated successfully!")
