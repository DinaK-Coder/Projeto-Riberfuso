"""Gera public/catalog/details.json (nome claro, material, marca e rosca) a partir da planilha revisada.
Uso: python3 scripts/build-catalog-details.py produtos-riberfuso.csv"""
import csv, json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parent.parent
rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8-sig"), delimiter=";"))
codigos = {p["c"] for p in json.load(open(raiz / "public/catalog/products.json", encoding="utf-8"))["products"]}
assert codigos == {r["codigo"] for r in rows}, "planilha e catálogo com códigos diferentes"
linhas = [json.dumps(r["codigo"]) + ":" + json.dumps([r["nome_sugerido"], r["material"], r["marca"], r["rosca"]], ensure_ascii=False, separators=(",", ":")) for r in rows]
(raiz / "public/catalog/details.json").write_text("{\n" + ",\n".join(linhas) + "\n}\n", encoding="utf-8")
print(len(rows), "itens")
