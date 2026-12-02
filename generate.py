#!/usr/bin/env python3
"""generate.py – samlar exakt de meningar appen SÄGER (inkl. ihopsatta) till stemmer.json."""
import json
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
JS = """
const fs = require('fs');
require('./public/data.js');
const D = globalThis.AMD_DATA;
const ut = [D.FRASER.start, D.FRASER.ratt, D.FRASER.felPos, D.FRASER.fel2,
  D.FRASER.tillbaka, D.FRASER.klarniva, D.FRASER.klar, D.FRASER.klar1, D.FRASER.klar2];
/* appen säger 'Bra! ' + stegets text vid varje rätt placering */
for (const id of Object.keys(D.STEG)) ut.push('Bra! ' + D.STEG[id].text);
console.log(JSON.stringify([...new Set(ut)], null, 1));
"""
out = subprocess.run(["node", "-e", JS], cwd=HERE, capture_output=True, text=True)
assert out.returncode == 0, out.stderr
lista = json.loads(out.stdout)
with open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8") as f:
    json.dump(lista, f, ensure_ascii=False, indent=1)
print(len(lista), "meningar")