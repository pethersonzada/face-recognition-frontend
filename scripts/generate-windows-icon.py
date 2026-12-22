"""Regenera o ICO do Windows a partir do logo exibido no README do perfil.

Requer opencv-contrib-python e numpy, já usados pelo motor do Studio.
Não depende de Pillow.
"""
from pathlib import Path
import struct

import cv2
import numpy as np

root = Path(__file__).resolve().parents[1]
source = root / "public" / "face_recognition_logo_claro.png"
target = root / "src-tauri" / "icons" / "icon.ico"
image = cv2.imdecode(np.fromfile(str(source), dtype=np.uint8), cv2.IMREAD_UNCHANGED)
if image is None:
    raise ValueError(f"Não foi possível ler o logo: {source}")
if image.ndim == 2:
    image = cv2.cvtColor(image, cv2.COLOR_GRAY2BGRA)
elif image.shape[2] == 3:
    image = cv2.cvtColor(image, cv2.COLOR_BGR2BGRA)
height, width = image.shape[:2]
if width <= 0 or height <= 0:
    raise ValueError("Logo inválido.")

sizes = (16, 32, 48, 64, 128, 256)
entries = []
for size in sizes:
    scale = min(size / width, size / height)
    resized = cv2.resize(image, (max(1, round(width * scale)), max(1, round(height * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    canvas = np.zeros((size, size, 4), dtype=np.uint8)
    y = (size - resized.shape[0]) // 2
    x = (size - resized.shape[1]) // 2
    canvas[y:y + resized.shape[0], x:x + resized.shape[1]] = resized
    ok, encoded = cv2.imencode(".png", canvas)
    if not ok:
        raise RuntimeError(f"Falha ao codificar ícone de {size}px.")
    entries.append((size, encoded.tobytes()))

header = struct.pack("<HHH", 0, 1, len(entries))
offset = 6 + 16 * len(entries)
directory = bytearray()
payload = bytearray()
for size, png in entries:
    directory.extend(struct.pack("<BBBBHHII", size if size < 256 else 0, size if size < 256 else 0, 0, 0, 1, 32, len(png), offset))
    payload.extend(png)
    offset += len(png)
target.write_bytes(header + directory + payload)
print(f"Ícone gerado a partir de {source}: {target}")
