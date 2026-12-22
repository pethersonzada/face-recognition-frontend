"""Generate Windows icon from the official uploaded PNG."""
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
source = root / "public" / "face_recognition_logo_claro.png"
with Image.open(source, formats=["PNG"]) as image:
    icon = ImageOps.contain(image.convert("RGBA"), (256, 256), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (256, 256))
    canvas.paste(icon, ((256-icon.width)//2, (256-icon.height)//2))
    target = root / "src-tauri" / "icons" / "icon.ico"
    canvas.save(target, sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
    with Image.open(target) as result:
        assert (256,256) in result.ico.sizes()

    canvas.save(root / "app" / "favicon.ico", sizes=[(16,16),(32,32),(64,64),(256,256)])
    apple = canvas.resize((180,180), Image.Resampling.LANCZOS)
    apple.save(root / "app" / "apple-icon.png")
    apple.save(root / "public" / "apple-touch-icon.png")
    og = Image.new("RGB", (1200,630), "#f3f1ec")
    mark = canvas.resize((420,420), Image.Resampling.LANCZOS)
    og.paste(mark, (390,105), mark)
    og.save(root / "app" / "opengraph-image.png")
