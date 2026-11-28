---
title: PDF Word Converter
sdk: docker
app_port: 7860
---
Free PDF<->Word converter (Flask + pdf2docx + LibreOffice).

## v2 changes
- Scanned PDFs: detected automatically, read with Tesseract OCR (Arabic + English), output is a Word file with text and simple tables.
- Normal PDFs: Arabic paragraphs marked right-to-left, reversed Arabic-Indic numbers (e.g. ٠١ -> ١٠) and misplaced end-of-sentence periods are repaired.
- Known limits: OCR digits are unreliable, "٥ جنيه" style mixed cells can swap order, complex layouts need manual cleanup. Untested: low-RAM hosts (LibreOffice + OCR need more than 512 MB to be comfortable).

## Deploy on Render (free)
Repo root must contain Dockerfile (i.e. upload the CONTENTS of this folder). Render > New > Web Service > connect repo > Language: Docker > Instance Type: Free > Deploy.
