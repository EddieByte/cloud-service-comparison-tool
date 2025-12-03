# AWS Service Comparison App

Full-stack prototype for comparing AWS services, their features, and pricing notes.

- **Backend**: FastAPI (Python)
- **Frontend**: React + TypeScript (Vite)
- **Data**: JSON seed file with 10 AWS services (EC2, S3, RDS, Lambda, VPC, DynamoDB, CloudFront, IAM, SageMaker, EKS)
- **CI**: GitHub Actions running lint + tests for frontend and backend

---

## Project structure

```text
backend/
  app/
    main.py        # FastAPI app and endpoints
    models.py      # Pydantic models
    storage.py     # Seed loading + in-memory cache
  data/
    aws_services_seed.json  # Seed data source
  tests/
    test_services_api.py
  requirements.txt
  Dockerfile

frontend/
  src/
    api/client.ts          # HTTP client helpers
    hooks/useFavorites.ts  # localStorage favorites hook
    components/            # Table, filters, detail view, modal
    types/aws.ts           # Shared TS interfaces
    App.tsx, main.tsx
    styles.css
  package.json
  tsconfig.json
  vite.config.ts
  Dockerfile

.github/workflows/ci.yml   # CI pipeline
README.md
```

---

## Backend (FastAPI)

### Install & run locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\\Scripts\\activate
pip install -r requirements.txt

# Run the API
uvicorn app.main:app --reload --port 8000
```

API will be at `http://localhost:8000`.

### Key endpoints

Interactive API docs are available at `http://localhost:8000/docs`.

- `GET /health` — basic health check
- `GET /services` — list services with optional filters:
  - `category` — e.g. `Compute`, `Storage`, `Database`, `Networking`, `AI/ML`, `Security`, `Containers`
  - `search` — free text across `name` and `summary`
  - `feature` — substring match against the `key_features` array
- `GET /services/{id}` — fetch details for a specific service (e.g. `ec2`, `s3`)
- `GET /services/compare?ids=ec2&ids=s3&ids=lambda` — compare up to **5** services side-by-side.
- `GET /categories` — list all unique categories present in the seed data.

Responses use the following structure (example):

```json
{
  "services": [
    {
      "id": "ec2",
      "name": "Amazon EC2",
      "category": "Compute",
      "summary": "Resizable compute capacity in the cloud with full OS-level control.",
      "key_features": [
        "Virtual servers with various instance families",
        "Auto Scaling and Load Balancing integration",
        "On-Demand, Reserved, and Spot pricing models"
      ],
      "pricing_notes": "Pay per second (Linux) or per hour for instances...",
      "pricing_estimates": {
        "example_scenarios": {
          "Small dev server": "t3.small in us-east-1 running 24/7 ~ $20-$25/month (compute only)"
        },
        "notes": "Actual pricing varies by region, tenancy, OS, and Savings Plan/RI commitments."
      },
      "links": {
        "docs": "https://docs.aws.amazon.com/ec2/",
        "console": "https://console.aws.amazon.com/ec2/home"
      }
    }
  ],
  "total": 1
}
```

### Tests & linting

```bash
cd backend
pytest
flake8 app tests
```

### Docker (backend)

From the project root:

```bash
docker build -t aws-service-comparison-backend -f backend/Dockerfile .
docker run --rm -p 8000:8000 aws-service-comparison-backend
```

---

## Frontend (React + TypeScript)

### Install & run locally

```bash
cd frontend
npm install

# Start dev server (defaults to http://localhost:5173)
npm run dev
```

The frontend expects the backend at `http://localhost:8000` by default. To change it, set:

```bash
# in frontend
set VITE_API_BASE_URL=http://your-backend-url  # Windows (PowerShell syntax may vary)
export VITE_API_BASE_URL=http://your-backend-url  # macOS/Linux
```

### Features

- Service discovery: browse and search across 10 AWS services.
- Real-time filtering by **category**, **search text**, **feature substring**, and **Free Tier availability**.
- Service browsing with a **card/grid layout** on the main page.
- Service comparison: select up to 5 services and view them in a side-by-side **comparison table**.
- **Favorites** support, stored in `localStorage`, toggled from the grid and detail page.
- **Column sorting** (name, category) applied to the grid ordering.
- **Service detail pages** via client-side routing (`/services/:id`) with free tier and documentation links.
- **Pricing notes modal** from the detail page with optional structured example scenarios.
- Responsive design that works on mobile, tablet, and desktop.

### Tests & linting

```bash
cd frontend
npm run lint
npm test
```

### Docker (frontend)

From the project root:

```bash
docker build -t aws-service-comparison-frontend -f frontend/Dockerfile .
docker run --rm -p 4173:4173 aws-service-comparison-frontend
```

Then open `http://localhost:4173`.

---

## Swapping the seed data source

The backend currently reads from `backend/data/aws_services_seed.json`. To replace this with a different source:

1. **Update the JSON seed file**
   - Keep the top-level structure:
     ```json
     { "services": [ { ...service objects... ] }
     ```
   - Each service object should match:
     ```json
     {
       "id": "ec2",
       "name": "Amazon EC2",
       "category": "Compute",
       "summary": "...",
       "key_features": ["..."],
       "pricing_notes": "...",
       "pricing_estimates": {
         "example_scenarios": { "Example": "Description" },
         "notes": "Optional extra notes"
       },
       "links": {
         "docs": "https://...",
         "console": "https://..."
       }
     }
     ```

2. **Wire in another source (e.g., AWS Pricing API)**
   - Replace `_load_seed_data` in `backend/app/storage.py` with logic that:
     - Fetches service/pricing data from the AWS Pricing API or your own data pipeline
     - Normalizes it into the `RawService` model shape
     - Builds a list of `Service` models
   - Keep the `Service` Pydantic model stable so the frontend does not need changes.

3. **Optional: add a refresh endpoint or background task**
   - For live pricing, you might:
     - Cache data in memory and refresh periodically
     - Or expose an admin-only endpoint that triggers a refresh from AWS Pricing.

---

## CI

GitHub Actions workflow (`.github/workflows/ci.yml`) runs on push and pull request:

- **Backend job**
  - Install Python dependencies
  - Run `flake8 app tests`
  - Run `pytest`

- **Frontend job**
  - Install Node dependencies
  - Run `npm run lint`
  - Run `npm test`
  - Run `npm run build`

---

## Next steps / roadmap

To evolve this prototype into a production-ready tool:

### 1. Live pricing integration

- **Direct AWS Pricing API**
  - Add an integration layer (e.g., `pricing_client.py`) to query the AWS Pricing API for SKUs relevant to EC2, S3, RDS, Lambda, etc.
  - Normalize prices into higher-level scenarios (e.g., "t3.small 24/7", "1 TB S3 Standard", etc.).
  - Store normalized data in an in-memory cache or a small database (e.g., DynamoDB or RDS).

- **Background refresh**
  - Use a scheduled job (e.g., cron, EventBridge scheduled rule, GitHub Actions, or a small ECS/Fargate task) to refresh pricing nightly.
  - Backend serves from the cached snapshot for low-latency, predictable queries.

- **Versioned pricing snapshots**
  - Optionally keep history (e.g., date-based snapshots in S3) so users can see price trends over time.

### 2. User accounts & personalization

- **Authentication**
  - Integrate with Amazon Cognito, Auth0, or a simple JWT-based auth service.
  - Protect user-specific endpoints (e.g., saved comparisons, custom tags) with access tokens.

- **Persisted favorites and views**
  - Extend the API to store favorites and user preferences server-side instead of only in `localStorage`.
  - Allow multiple favorite lists (e.g., "Prod", "Dev", "Experimentation").

- **Custom comparison sets**
  - Let users create and save named comparisons with a specific set of services and assumed usage patterns.
  - Add export (CSV/PDF) for sharing with teams.

### 3. UX and feature enhancements

- Add more categories (Networking, ML/AI, Security, Analytics) and services to the JSON seed.
- Add more columns (SLA, typical latency, managed vs. serverless, recommended use cases).
- Support **multi-service side-by-side comparison** with a focused view rather than only a table.
- Add **dark/light theme toggle** and improved accessibility (ARIA roles, keyboard navigation, focus states).

### 4. Deployment

- Containerize both services (already done) and deploy via:
  - ECS/Fargate, EKS, or App Runner for backend
  - S3 + CloudFront or a static hosting service for frontend
- Add environment-specific configs (e.g., API base URLs, feature flags) via env vars.

This prototype gives you a clean starting point for experimenting with AWS service comparisons and can be iteratively expanded as you plug in live data and authentication.
