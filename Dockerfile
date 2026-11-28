FROM python:3.11-slim
RUN apt-get update && apt-get install -y --no-install-recommends libreoffice-writer tesseract-ocr tesseract-ocr-ara tesseract-ocr-eng fonts-noto-core fonts-noto-naskh-arabic fonts-amiri fonts-dejavu && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
ENV PORT=10000
EXPOSE 10000
# Free plan has 512 MB RAM: one worker, two threads
CMD ["sh","-c","gunicorn -b 0.0.0.0:${PORT} -w 1 --threads 2 --timeout 300 app:app"]
