"""PDF -> DOCX with scan detection + free OCR (Tesseract, Arabic+English)."""
import os, subprocess, re
import pymupdf
from pdf2docx import Converter
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def has_text(pdf, min_chars=30):
    doc = pymupdf.open(pdf)
    try:
        n = sum(len(p.get_text().strip()) for p in list(doc)[:5])
        return n >= min_chars
    finally:
        doc.close()

def ocr_pdf(src, dst, langs="ara+eng"):
    """Adds an invisible text layer to scanned pages. Returns True on success."""
    r = subprocess.run(["ocrmypdf", "-l", langs, "--force-ocr", "--deskew",
                        "--optimize", "0", "--jobs", "1", src, dst],
                       capture_output=True, timeout=600)
    return r.returncode == 0 and os.path.exists(dst)

ARABIC = re.compile(r"[\u0600-\u06FF]")

DIG = re.compile(r"[\u0660-\u0669\u06F0-\u06F9]{2,}")
def _fix_text(p):
    """PDF extraction gives multi-digit Arabic-Indic numbers reversed and puts
    sentence-final punctuation at the start. Repair both inside Arabic text."""
    for r in p.runs:
        if DIG.search(r.text):
            r.text = DIG.sub(lambda m: m.group(0)[::-1], r.text)
    full = p.text.lstrip()
    if full[:1] in ".،:!؟" and ARABIC.search(full[1:]):
        f = next(r for r in p.runs if r.text.strip())
        f.text = f.text.lstrip()[1:]
        p.runs[-1].text = p.runs[-1].text.rstrip() + full[0]

def fix_rtl(docx_path):
    """Mark paragraphs whose text is mostly Arabic as right-to-left."""
    d = Document(docx_path)
    doc_ar = bool(ARABIC.search("\n".join(p.text for p in d.paragraphs)) or any(ARABIC.search(c.text) for t in d.tables for r in t.rows for c in r.cells))
    def paras(d):
        for p in d.paragraphs: yield p
        for t in d.tables:
            for row in t.rows:
                for c in row.cells:
                    for p in c.paragraphs: yield p
    for p in paras(d):
        txt = p.text
        if DIG.search(txt) and doc_ar:
            _fix_text(p)
        letters = [c for c in txt if c.isalpha()]
        if letters and sum(1 for c in letters if ARABIC.match(c)) / len(letters) > 0.5:
            if not (DIG.search(txt) and doc_ar):
                _fix_text(p)
            pPr = p._p.get_or_add_pPr()
            if pPr.find(qn("w:bidi")) is None:
                pPr.append(OxmlElement("w:bidi"))
            for r in p.runs:
                rPr = r._r.get_or_add_rPr()
                if rPr.find(qn("w:rtl")) is None:
                    rPr.append(OxmlElement("w:rtl"))
    d.save(docx_path)

def pdf_to_docx(src, out, workdir):
    """Returns 'text' (normal PDF) or 'ocr' (scanned PDF)."""
    if not has_text(src):
        from ocr_lib import scanned_pdf_to_docx
        scanned_pdf_to_docx(src, out, workdir)
        return "ocr"
    cv = Converter(src)
    try:
        cv.convert(out)
    finally:
        cv.close()
    try:
        fix_rtl(out)
    except Exception:
        pass
    return "text"
