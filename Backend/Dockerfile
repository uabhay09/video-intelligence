FROM node:22-slim AS nodesource

FROM python:3.11-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg \
    && rm -rf /var/lib/apt/lists/*

COPY --from=nodesource /usr/local/bin/node /usr/local/bin/node

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV PYTHONUNBUFFERED=1

# Railway provides the port in $PORT; 8080 is the fallback for local runs
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT:-8080}