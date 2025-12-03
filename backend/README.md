# AWS Services Explorer Backend (FastAPI)

## Setup

1. Create and activate a virtual environment (optional but recommended):

```bash
python -m venv .venv
# On Windows PowerShell
.venv\\Scripts\\Activate.ps1
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

## Running the server

From this `backend` directory, run:

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.

## Endpoints

All endpoints are automatically documented at `http://localhost:8000/docs`.

- `GET /health` – health check.
- `GET /services` – list all AWS services with optional filters:
  - `category` – filter by category name.
  - `search` – free-text search across name and summary.
  - `feature` – substring search in key features.
- `GET /services/{id}` – get details for a single service by its `id` (e.g. `ec2`, `s3`).
- `GET /services/compare?ids=ec2&ids=s3&ids=lambda` – return up to **5** services for comparison.
- `GET /categories` – list all unique service categories.

CORS is enabled for local frontends (including `http://localhost:5173`) so the React app can access the API.
