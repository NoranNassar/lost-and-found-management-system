FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PYTHONPATH=/app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt backend/requirements.txt

RUN python -m pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r backend/requirements.txt && \
    pip install --no-cache-dir pybind11

COPY . .

RUN cmake -S matching_engine \
    -B matching_engine/build \
    -DCMAKE_BUILD_TYPE=Release \
    -Dpybind11_DIR="$(python -m pybind11 --cmakedir)" \
    -DPython_EXECUTABLE="$(python -c 'import sys; print(sys.executable)')" \
    && cmake --build matching_engine/build --config Release

    RUN python -c "import sys; sys.path.insert(0, '/app/matching_engine/build'); import matching_module; print('C++ Matching Engine loaded successfully')"
EXPOSE 10000

CMD ["sh", "-c", "alembic upgrade head && exec uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-10000}"]