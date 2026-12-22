"""Local JSON command adapter for the shared Studio UI. No network listener."""
import base64
import json
import tempfile
from pathlib import Path
from .reports import export_csv, export_xlsx
import sys
from .storage import Store, NOTICE_VERSION

NOTICE = "O Face Capture usa descritores faciais para testes de presença de adultos voluntários.\nO processamento e armazenamento são locais. Imagens brutas não são salvas pelo aplicativo.\nA biometria é opcional: existe registro manual. Cada pessoa deve autorizar seu próprio cadastro.\nÉ possível desativar, revogar a biometria e excluir o cadastro. Relatórios exportados e backups\ndevem ser tratados separadamente pelo responsável. O banco não possui criptografia própria.\nA distância é experimental: não comprova identidade nem autoriza abertura de portas.\nUse somente em terminal supervisionado, sem vigilância ou menores, após avaliação institucional\nde finalidade, base legal, retenção, segurança e direitos dos titulares."

def dispatch(store, request):
    action = request["action"]
    args = request.get("args", {})
    if not isinstance(args, dict):
        raise ValueError("Argumentos inválidos.")
    if action == "privacy.notice":
        return {"text": NOTICE, "version": NOTICE_VERSION, "accepted": store.setting("notice") == NOTICE_VERSION}
    if action == "privacy.accept":
        if args.get("confirmed") is not True or args.get("version") != NOTICE_VERSION:
            raise ValueError("Aceite explícito obrigatório.")
        store.set_setting("notice", NOTICE_VERSION)
        return True
    if store.setting("notice") != NOTICE_VERSION:
        raise ValueError("Aceite do aviso de privacidade necessário.")
    if action == "biometrics.enroll":
        if args.get("consent") is not True:
            raise ValueError("Consentimento individual obrigatório.")
        person_id = args.get("person_id")
        if type(person_id) is not int:
            raise ValueError("Pessoa inválida.")
        person = store.person(person_id)
        if not person["active"]:
            raise ValueError("Pessoa inativa.")
        images = args.get("images")
        if not isinstance(images, list) or not 3 <= len(images) <= 8:
            raise ValueError("Envie de 3 a 8 imagens.")
        if sum(len(item) for item in images if isinstance(item, str)) > 24 * 1024 * 1024:
            raise ValueError("O conjunto de imagens excede 18 MB.")
        descriptors = []
        for encoded in images:
            if not isinstance(encoded, str) or len(encoded) > 16 * 1024 * 1024:
                raise ValueError("Imagem inválida ou muito grande.")
            try:
                raw = base64.b64decode(encoded, validate=True)
            except (ValueError, base64.binascii.Error) as exc:
                raise ValueError("Codificação de imagem inválida.") from exc
            if len(raw) > 12 * 1024 * 1024 or not (raw.startswith(bytes.fromhex("89504e470d0a1a0a")) or raw.startswith(bytes.fromhex("ffd8ff"))):
                raise ValueError("Somente JPEG/PNG de até 12 MB.")
            import cv2
            import numpy as np
            from .biometrics import DescriptorEngine
            frame = cv2.imdecode(np.frombuffer(raw, dtype=np.uint8), cv2.IMREAD_COLOR)
            if frame is None or frame.shape[0] * frame.shape[1] > 16000000:
                raise ValueError("Imagem inválida ou acima de 16 megapixels.")
            descriptor, _ = DescriptorEngine("lbph").extract(frame)
            descriptors.append(descriptor)
        store.save_samples(person_id, "lbph-hist-v1", descriptors, consent=True)
        return {"samples": len(descriptors)}
    if action == "biometrics.recognize":
        encoded = args.get("image")
        if not isinstance(encoded, str) or len(encoded) > 16 * 1024 * 1024:
            raise ValueError("Imagem inválida ou muito grande.")
        try:
            raw = base64.b64decode(encoded, validate=True)
        except (ValueError, base64.binascii.Error) as exc:
            raise ValueError("Codificação de imagem inválida.") from exc
        if len(raw) > 12 * 1024 * 1024 or not (raw.startswith(bytes.fromhex("89504e470d0a1a0a")) or raw.startswith(bytes.fromhex("ffd8ff"))):
            raise ValueError("Somente JPEG/PNG de até 12 MB.")
        if not store.gallery("lbph-hist-v1"):
            return {"recognized": False, "recorded": False}
        import cv2
        import numpy as np
        from .biometrics import DescriptorEngine, Gallery
        frame = cv2.imdecode(np.frombuffer(raw, dtype=np.uint8), cv2.IMREAD_COLOR)
        if frame is None or frame.shape[0] * frame.shape[1] > 16000000:
            raise ValueError("Imagem inválida ou acima de 16 megapixels.")
        engine = DescriptorEngine("lbph")
        descriptor, _ = engine.extract(frame)
        match = Gallery(engine, store.gallery(engine.key)).match(descriptor)
        if match is None:
            return {"recognized": False, "recorded": False}
        recorded = store.record(match.person_id, cooldown=int(store.setting("cooldown") or 60),
                                source="biometric", distance=match.distance,
                                enrollment_revision=match.enrollment_revision)
        return {"recognized": True, "recorded": recorded, "name": match.name, "code": match.code}
    if action == "people.list":
        return [{key: row[key] for key in ("id", "code", "name", "role", "active", "sample_count")}
                for row in store.people(args.get("search", ""))]
    if action == "people.add":
        return {"id": store.add_person(args["code"], args["name"], args["role"])}
    if action == "people.active":
        if type(args["active"]) is not bool:
            raise ValueError("Estado inválido.")
        store.set_active(args["id"], args["active"])
        return True
    if action == "people.revoke":
        store.revoke_biometrics(args["id"])
        return True
    if action == "people.delete":
        if args.get("confirmed") is not True:
            raise ValueError("Confirmação obrigatória.")
        store.delete_person(args["id"])
        return True
    if action == "settings.get":
        return {"cooldown": int(store.setting("cooldown", "60"))}
    if action == "settings.cooldown":
        value = args.get("value")
        if type(value) is not int or not 1 <= value <= 86400:
            raise ValueError("Intervalo inválido.")
        store.set_setting("cooldown", str(value))
        return {"cooldown": value}
    if action == "attendance.lookup":
        person = store.by_code(args["code"])
        if person is None or not person["active"]:
            raise ValueError("Pessoa ativa não encontrada.")
        return {key: person[key] for key in ("id", "code", "name")}
    if action == "attendance.manual":
        person = store.by_code(args["code"])
        if person is None:
            raise ValueError("Pessoa não encontrada.")
        if args.get("confirmed") is not True or args.get("person_id") != person["id"]:
            raise ValueError("Confirmação nominal obrigatória.")
        return {"recorded": store.record(person["id"], int(store.setting("cooldown", "60")))}
    if action == "attendance.history":
        return [dict(row) for row in store.history(start=args.get("start"),
            end=args.get("end"), person_id=args.get("person_id"), limit=500)]
    if action == "reports.export":
        fmt = args.get("format")
        if fmt not in ("csv", "xlsx"):
            raise ValueError("Formato inválido.")
        records = list(store.history(start=args.get("start"), end=args.get("end"),
                                     person_id=args.get("person_id"), limit=10001))
        if len(records) > 10000:
            raise ValueError("Reduza o período do relatório.")
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / f"presencas.{fmt}"
            (export_csv if fmt == "csv" else export_xlsx)(path, records)
            return {"filename": path.name, "base64": base64.b64encode(path.read_bytes()).decode("ascii")}
    raise ValueError("Comando desconhecido.")

def main():
    store = Store()
    try:
        for line in sys.stdin:
            try:
                result = dispatch(store, json.loads(line))
                response = {"ok": True, "result": result}
            except ValueError as exc:
                response = {"ok": False, "error": str(exc) or "Dados inválidos."}
            except (KeyError, TypeError):
                response = {"ok": False, "error": "Comando ou dados inválidos."}
            print(json.dumps(response, ensure_ascii=True), flush=True)
    finally:
        store.close()

if __name__ == "__main__":
    main()
