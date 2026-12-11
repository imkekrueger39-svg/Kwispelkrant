"""Verwerk PDF, Statbel-werkboek en VRBG2025 WFS-lagen (EPSG:31370).
Gebruik: python scripts/importeer-hondenkaart.py PDF XLSX GEMEENTEN_JSON PROVINCIES_JSON
Vereist pdfplumber en openpyxl. Gebruik het Statbel-tabblad "Bevolking in
2026" en de lagen RefgemG100 en RefprvG100 uit de WFS VRBG2025 van
Digitaal Vlaanderen (https://geo.api.vlaanderen.be/VRBG2025/wfs).
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

import openpyxl
import pdfplumber

ROOT = Path(__file__).resolve().parents[1]
CODES = {
    "Antwerpen": "10000", "Limburg": "70000", "Oost-Vlaanderen": "40000",
    "Vlaams-Brabant": "20001", "West-Vlaanderen": "30000",
}
RECORD = re.compile(r"([^\d]+?)\s+(\d+)\s+(\d+)(?:\s+|$)")


def naam_sleutel(naam):
    return "".join(c for c in unicodedata.normalize("NFKD", naam.casefold())
                   if c.isalnum())


def lees_dieren(pad):
    with pdfplumber.open(pad) as pdf:
        teksten = [p.extract_text() for p in pdf.pages]
    provincies = [RECORD.fullmatch(regel).groups() for regel in teksten[0].splitlines()[1:6]]
    assert [rij[0] for rij in provincies] == list(CODES)
    gemeenten = []
    for provincie, pagina in zip(CODES, teksten, strict=True):
        tabel = pagina.split("Gemeente Honden Katten Gemeente Honden Katten\n", 1)[1]
        tabel = tabel.split("\nAantal geregistreerde", 1)[0].strip()
        # De lange gemeentenaam en de hondencel overlappen in de PDF-tekstlaag.
        tabel = tabel.replace("Beveren-Kruibeke-Zwijndrec1h3t974 7537",
                              "Beveren-Kruibeke-Zwijndrecht 13974 7537")
        for regel in tabel.splitlines():
            rijen = list(RECORD.finditer(regel))
            assert rijen and rijen[0].start() == 0 and rijen[-1].end() == len(regel), regel
            for rij in rijen:
                naam, honden, katten = rij.groups()
                gemeenten.append((provincie, naam.strip(), honden, katten))
    return provincies, gemeenten


def lees_grenzen(pad):
    data = json.loads(Path(pad).read_text())
    assert data["crs"]["properties"]["name"].endswith("31370")
    grenzen = {f["properties"]["NISCODE"]: f for f in data["features"]}
    assert len(grenzen) == len(data["features"])
    return grenzen


def vorm(feature):
    geo = feature["geometry"]
    assert geo["type"] in ("Polygon", "MultiPolygon")
    polygons = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    # Lambert 72 blijft de projectie. Schaal naar kaarteenheden van 250 m.
    ringen = [[(round((x - 20000) / 250, 1), round((250000 - y) / 250, 1))
               for x, y, *_ in ring] for poly in polygons for ring in poly]
    xs, ys = zip(*(punt for ring in ringen for punt in ring))
    pad = "".join("M" + " ".join(f"{x:g},{y:g}" for x, y in ring[:-1]) + "Z" for ring in ringen)
    return {"pad": pad, "grenzen": [min(xs), min(ys), max(xs), max(ys)]}


def schrijf(pad, data):
    pad.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")


def main(pdf, xlsx, gemeentes_json, provincies_json):
    totalen, rijen = lees_dieren(pdf)
    gemeentes = lees_grenzen(gemeentes_json)
    grenzen = lees_grenzen(provincies_json)
    workbook = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    bevolking = {}
    ouders = {}
    for code, naam, _, _, totaal in workbook["Bevolking in 2026"].values:
        if not isinstance(totaal, int):
            continue
        assert code not in bevolking, code
        bevolking[code] = (naam, totaal)
        # Vlaams-Brabant heeft twee arrondissementen met prefix 23 en 24.
        ouders[code] = "20001" if code[:2] in ("23", "24") else code[0] + "0000"
    workbook.close()
    namen = {(ouders[code], naam_sleutel(f["properties"]["NAAM"])): code
             for code, f in gemeentes.items()}
    assert len(namen) == len(gemeentes) == len(rijen) == 285
    provincies = []
    gemeenten = []
    for naam, honden, katten in totalen:
        code = CODES[naam]
        assert grenzen[code]["properties"]["NAAM"] == naam
        provincies.append(dict(code=code, naam=naam, honden=int(honden), katten=int(katten),
                               inwoners=bevolking[code][1]))
    for provincie, naam, honden, katten in rijen:
        ouder = CODES[provincie]
        code = namen.pop((ouder, naam_sleutel(naam)))
        assert naam_sleutel(bevolking[code][0]) == naam_sleutel(naam), (naam, bevolking[code])
        gemeenten.append(dict(code=code, provincie=ouder, naam=naam, honden=int(honden),
                              katten=int(katten), inwoners=bevolking[code][1]))
    assert not namen
    lagen = {}
    for p in provincies:
        leden = [g for g in gemeenten if g["provincie"] == p["code"]]
        verschillen = {veld: sum(g[veld] for g in leden) - p[veld]
                       for veld in ("honden", "katten", "inwoners")}
        print(p["naam"], len(leden), verschillen)
        assert not any(verschillen.values()), (p["naam"], verschillen)
        lagen[p["code"]] = {g["code"]: vorm(gemeentes[g["code"]]) for g in leden}
    for code, laag in lagen.items():
        schrijf(ROOT / f"public/hondenkaart/{code}.json", laag)
    schrijf(ROOT / "lib/hondenkaart/provinciegrenzen.json", {c: vorm(f) for c, f in grenzen.items()})
    schrijf(ROOT / "lib/hondenkaart/registraties.json", {"provincies": provincies, "gemeenten": gemeenten})


if __name__ == "__main__":
    main(*sys.argv[1:])
