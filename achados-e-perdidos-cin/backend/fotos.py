from base64 import b64decode
from binascii import Error
from io import BytesIO

from PIL import Image, ImageOps

LIMITE_FOTO = 5 * 1024 * 1024
FORMATOS = ("JPEG", "PNG", "WEBP")


def normalizar_foto(base64: str) -> bytes:
    if len(base64) > ((LIMITE_FOTO + 2) // 3) * 4:
        raise ValueError("A foto precisa ter até 5 MB.")

    try:
        dados = b64decode(base64, validate=True)
    except (Error, ValueError) as erro:
        raise ValueError("A foto enviada é inválida.") from erro
    if len(dados) > LIMITE_FOTO:
        raise ValueError("A foto precisa ter até 5 MB.")

    try:
        with Image.open(BytesIO(dados), formats=FORMATOS) as original:
            if original.width * original.height > 24_000_000:
                raise ValueError("A foto é grande demais. Reduza a resolução e tente novamente.")
            if getattr(original, "is_animated", False):
                raise ValueError("Escolha uma foto estática em JPG, PNG ou WebP.")
            imagem = ImageOps.exif_transpose(original)
            imagem.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            if "A" in imagem.getbands() or "transparency" in imagem.info:
                rgba = imagem.convert("RGBA")
                imagem = Image.new("RGB", rgba.size, "white")
                imagem.paste(rgba, mask=rgba.getchannel("A"))
            saida = BytesIO()
            imagem.convert("RGB").save(saida, "JPEG", quality=87)
            return saida.getvalue()
    except (OSError, Image.DecompressionBombError, SyntaxError) as erro:
        raise ValueError("Escolha uma foto válida em JPG, PNG ou WebP.") from erro
