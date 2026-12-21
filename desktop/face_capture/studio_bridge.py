"""Local JSON command adapter for the shared Studio UI. No network listener."""
import json
import sys
from .storage import Store

def dispatch(store, request):
    action = request["action"]
    args = request.get("args", {})
    if not isinstance(args, dict):
        raise ValueError("Argumentos inválidos.")
    if action == "people.list":
        return [dict(row) for row in store.people(args.get("search", ""))]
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
    if action == "attendance.manual":
        person = store.by_code(args["code"])
        if person is None:
            raise ValueError("Pessoa não encontrada.")
        return {"recorded": store.record(person["id"], args.get("cooldown", 60))}
    if action == "attendance.history":
        return [dict(row) for row in store.history(start=args.get("start"),
            end=args.get("end"), person_id=args.get("person_id"), limit=500)]
    raise ValueError("Comando desconhecido.")

def main():
    store = Store()
    try:
        for line in sys.stdin:
            try:
                result = dispatch(store, json.loads(line))
                response = {"ok": True, "result": result}
            except (ValueError, KeyError, TypeError):
                response = {"ok": False, "error": "Comando ou dados inválidos."}
            print(json.dumps(response, ensure_ascii=True), flush=True)
    finally:
        store.close()

if __name__ == "__main__":
    main()
