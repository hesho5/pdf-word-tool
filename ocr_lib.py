"""Scanned PDF -> DOCX using Tesseract (free). Arabic + English. Detects simple tables."""
import os, subprocess, csv, io, statistics
import pymupdf
from docx import Document
from docx.shared import Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

MAX_OCR_PAGES = 10  # free server is small

def _is_ar(s):
    L = [c for c in s if c.isalpha()]
    return bool(L) and sum('\u0600' <= c <= '\u06FF' for c in L) / len(L) > 0.4

def _ocr_page(png, langs):
    r = subprocess.run(["tesseract", png, "stdout", "-l", langs, "--psm", "4", "tsv"],
                       capture_output=True, timeout=300)
    rows = list(csv.reader(io.StringIO(r.stdout.decode("utf-8", "replace")), delimiter="\t", quoting=csv.QUOTE_NONE))
    words = []
    for x in rows[1:]:
        if len(x) >= 12 and x[0] == "5" and x[11].strip() and float(x[10]) > 20:
            words.append(dict(l=int(x[6]), t=int(x[7]), w=int(x[8]), h=int(x[9]), s=x[11].strip()))
    return words

def _lines(words):
    words.sort(key=lambda w: w["t"] + w["h"] / 2)
    lines = []
    for w in words:
        cy = w["t"] + w["h"] / 2
        for ln in lines:
            if abs(ln["cy"] - cy) < max(ln["h"], w["h"]) * 0.6:
                ln["w"].append(w); ln["cy"] = (ln["cy"] + cy) / 2; ln["h"] = max(ln["h"], w["h"]); break
        else:
            lines.append(dict(cy=cy, h=w["h"], w=[w]))
    lines.sort(key=lambda l: l["cy"])
    return lines

def _cells(line):
    ws = line["w"]
    ar = _is_ar(" ".join(w["s"] for w in ws))
    ws = sorted(ws, key=lambda w: w["l"], reverse=ar)   # logical order
    gap_lim = line["h"] * 2.5
    cells, cur = [], [ws[0]]
    for a, b in zip(ws, ws[1:]):
        gap = (a["l"] - (b["l"] + b["w"])) if ar else (b["l"] - (a["l"] + a["w"]))
        if gap > gap_lim: cells.append(cur); cur = [b]
        else: cur.append(b)
    cells.append(cur)
    return ar, [" ".join(w["s"] for w in c) for c in cells]

def _rtl(p, on=True):
    if on:
        p._p.get_or_add_pPr().append(OxmlElement("w:bidi"))
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        for r in p.runs:
            r._r.get_or_add_rPr().append(OxmlElement("w:rtl"))

def scanned_pdf_to_docx(src, out, workdir, langs="ara+eng", dpi=200):
    pdf = pymupdf.open(src)
    if len(pdf) > MAX_OCR_PAGES:
        raise ValueError('too_many_pages')
    d = Document()
    for pi, page in enumerate(pdf):
        png = os.path.join(workdir, "p%d.png" % pi)
        page.get_pixmap(dpi=dpi).save(png)
        lines = _lines(_ocr_page(png, langs))
        i = 0
        while i < len(lines):
            ar, cells = _cells(lines[i])
            if len(cells) >= 2:
                j, block = i, []
                while j < len(lines):
                    a2, c2 = _cells(lines[j])
                    if len(c2) == len(cells): block.append((a2, c2)); j += 1
                    else: break
                if len(block) >= 2:
                    t = d.add_table(rows=len(block), cols=len(cells)); t.style = "Table Grid"
                    for ri, (a2, c2) in enumerate(block):
                        for ci, txt in enumerate(c2):
                            p = t.cell(ri, ci).paragraphs[0]; p.add_run(txt); _rtl(p, a2)
                    if any(a for a, _ in block):
                        tp = t._tbl.tblPr; bv = OxmlElement("w:bidiVisual"); tp.append(bv)
                    i = j; continue
            p = d.add_paragraph(); p.add_run(" ".join(cells)); _rtl(p, ar)
            i += 1
        if pi < len(pdf) - 1: d.add_page_break()
    d.save(out)
