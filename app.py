import os, subprocess, tempfile, shutil, uuid
from flask import Flask, request, send_file, render_template, jsonify
from convert_lib import pdf_to_docx

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 20 * 1024 * 1024  # 20 MB

@app.route("/")
def index():
    return render_template("home.html")

@app.route("/pdf-to-word")
def p2w():
    return render_template("pdf_to_word.html")

@app.route("/word-to-pdf")
def w2p():
    return render_template("word_to_pdf.html")

def _fail(msg, code=400):
    return jsonify(error=msg), code

@app.route("/convert/<kind>", methods=["POST"])
def convert(kind):
    f = request.files.get("file")
    if not f or not f.filename:
        return _fail("No file")
    d = tempfile.mkdtemp()
    try:
        base = "file"
        if kind == "pdf-to-word":
            if not f.filename.lower().endswith(".pdf"):
                return _fail("Please upload a .pdf file")
            src = os.path.join(d, base + ".pdf"); f.save(src)
            if open(src, "rb").read(5) != b"%PDF-":
                return _fail("Not a valid PDF")
            out = os.path.join(d, base + ".docx")
            note = pdf_to_docx(src, out, d)
            name = os.path.splitext(os.path.basename(f.filename))[0] + ".docx"
        elif kind == "word-to-pdf":
            ext = os.path.splitext(f.filename.lower())[1]
            if ext not in (".docx", ".doc", ".odt", ".rtf"):
                return _fail("Please upload a .docx file")
            src = os.path.join(d, base + ext); f.save(src)
            r = subprocess.run(["soffice", "--headless", "--norestore",
                f"-env:UserInstallation=file://{d}/lo", "--convert-to", "pdf",
                "--outdir", d, src], capture_output=True, timeout=120)
            out = os.path.join(d, base + ".pdf")
            if not os.path.exists(out):
                return _fail("Conversion failed", 500)
            name = os.path.splitext(os.path.basename(f.filename))[0] + ".pdf"
        else:
            return _fail("Unknown tool", 404)
        data = open(out, "rb").read()
    except ValueError as e:
        return _fail("Scanned PDFs are limited to 10 pages on the free server" if "too_many" in str(e) else "Invalid file", 400)
    except Exception as e:
        return _fail("Conversion failed: %s" % type(e).__name__, 500)
    finally:
        shutil.rmtree(d, ignore_errors=True)  # files are never kept
    import io
    return send_file(io.BytesIO(data), as_attachment=True, download_name=name)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 7860)))
