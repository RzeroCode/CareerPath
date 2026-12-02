# Local development image (see compose.yaml). Not a production server.

# The screen: built with Node; only the built files go into the app image.
FROM node:26-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

# The app user must own /app so `docker compose up --watch` can update files in it.
RUN useradd --create-home app && install -d -o app -g app /app
WORKDIR /app

COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir -r requirements-dev.txt

COPY --chown=app:app . .
COPY --from=frontend --chown=app:app /frontend/dist frontend/dist
USER app
