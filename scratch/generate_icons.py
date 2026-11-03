import os
from PIL import Image

def generate_icons():
    src_path = "public/TALENT ALM Logo.png"
    if not os.path.exists(src_path):
        print("Source image not found:", src_path)
        return

    # Convert strictly to RGBA to satisfy Turbopack ICO and modern web standards
    img = Image.open(src_path).convert("RGBA")
    print("Opened source image and converted to:", img.size, img.mode)

    # 1. Generate icon.png (512x512) for Next.js App Router app/icon.png and public/icon.png
    icon_512 = img.resize((512, 512), Image.Resampling.LANCZOS)
    icon_512.save("src/app/icon.png", format="PNG", optimize=True)
    icon_512.save("public/icon.png", format="PNG", optimize=True)
    print("Saved src/app/icon.png and public/icon.png (512x512 RGBA)")

    # 2. Generate apple-icon.png (180x180) for Next.js App Router app/apple-icon.png and public/apple-icon.png
    apple_180 = img.resize((180, 180), Image.Resampling.LANCZOS)
    apple_180.save("src/app/apple-icon.png", format="PNG", optimize=True)
    apple_180.save("public/apple-icon.png", format="PNG", optimize=True)
    print("Saved src/app/apple-icon.png and public/apple-icon.png (180x180 RGBA)")

    # 3. Generate favicon.ico (multi-size 16, 32, 48) with RGBA frames
    ico_sizes = [(16, 16), (32, 32), (48, 48)]
    img.save("src/app/favicon.ico", format="ICO", sizes=ico_sizes)
    img.save("public/favicon.ico", format="ICO", sizes=ico_sizes)
    print("Saved src/app/favicon.ico and public/favicon.ico with RGBA frames")

    # 4. Generate 32x32 and 16x16 pngs
    icon_32 = img.resize((32, 32), Image.Resampling.LANCZOS)
    icon_32.save("public/favicon-32x32.png", format="PNG", optimize=True)
    icon_16 = img.resize((16, 16), Image.Resampling.LANCZOS)
    icon_16.save("public/favicon-16x16.png", format="PNG", optimize=True)
    print("Saved favicon-32x32.png and favicon-16x16.png (RGBA)")

if __name__ == "__main__":
    generate_icons()
