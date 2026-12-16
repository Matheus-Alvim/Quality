"""Converte o ZIP verificado da NASA sem extrair arquivos em disco."""
import csv
import hashlib
import math
import sys
from pathlib import Path
from zipfile import ZipFile

SHA = 'de9c8685cb0e07b4f39459dc282b49192a3ad660e9577ff99b68dc9994e35d27'


def normalize(rows):
    for r in rows:
        yield [r["case"], r["run"], "" if math.isnan(r["VB"]) else r["VB"],
               "mm", {1: "Ferro fundido", 2: "Aço"}[r["material"]],
               r["DOC"], r["feed"]]


if __name__ == "__main__":
    from scipy.io import loadmat
    path = Path(sys.argv[1])
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA:
        sys.exit("Arquivo diferente da versão inspecionada. Revise a origem.")
    with ZipFile(path) as source, source.open("mill.mat") as mat:
        rows = loadmat(mat, squeeze_me=True)["mill"]
    with open(sys.argv[2], "x", newline="", encoding="utf-8") as out:
        writer = csv.writer(out)
        writer.writerow(["experimento", "rodada", "desgaste", "unidade",
                         "material", "profundidade", "avanco"])
        writer.writerows(normalize(rows))
