"""Validate the committed Windows icon without third-party dependencies."""
from pathlib import Path
import struct

path = Path("src-tauri/icons/icon.ico")
data = path.read_bytes()
if len(data) < 6:
    raise ValueError("Arquivo ICO vazio ou truncado.")
reserved, kind, count = struct.unpack_from("<HHH", data)
if (reserved, kind) != (0, 1) or count == 0:
    raise ValueError("Cabeçalho ICO inválido.")
if len(data) < 6 + 16 * count:
    raise ValueError("Diretório ICO truncado.")
sizes = set()
for i in range(count):
    width, height, _, _, _, _, length, offset = struct.unpack_from("<BBBBHHII", data, 6 + i * 16)
    sizes.add((width or 256, height or 256))
    if not length or offset < 6 + 16 * count or offset + length > len(data):
        raise ValueError("Imagem ICO ausente ou truncada.")
required = {(16, 16), (32, 32), (64, 64), (256, 256)}
if not required.issubset(sizes):
    raise ValueError(f"Resoluções ausentes no ICO: {required - sizes}")
print("Ícone Windows versionado e validado:", sorted(sizes))
