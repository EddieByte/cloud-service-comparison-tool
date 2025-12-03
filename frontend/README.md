# AWS Services Explorer Frontend (React + TypeScript + Vite)

## Setup

From the `frontend` directory:

1. Install dependencies:

```bash
npm install
```

This installs React, Vite, TailwindCSS, and related tooling.

2. Start the development server:

```bash
npm run dev
```

Vite will start on `http://localhost:5173` by default.

## Features

- Fetches **10 AWS services** (EC2, S3, RDS, Lambda, VPC, DynamoDB, CloudFront, IAM, SageMaker, EKS) and categories from the FastAPI backend.
- Real-time filtering (client-side) by:
  - Search term (name + summary)
  - Category
  - Free Tier availability
  - Optional feature substring
- Grid-based service browsing view with hover effects and subtle animations.
- Side-by-side **comparison table** for up to 5 selected services.
- Detail page for each service at `/services/{id}` with free-tier info and links.
- Modal with extended pricing/pricing-estimate notes.
- Favorites stored in `localStorage` so preferred services persist across sessions.

## Components overview

- `App.tsx` – top-level router and pages for service list and detail.
- `api/client.ts` – typed client for all backend endpoints.
- `types/aws.ts` – shared TypeScript interfaces for AWS services and pricing data.
- `hooks/useFavorites.ts` – manages favorite services in `localStorage`.
- `components/FiltersBar.tsx` – search, category, feature, favorites, and Free Tier filters.
- `components/ServiceDetail.tsx` – service detail layout and free tier information.
- `components/PricingModal.tsx` – modal for pricing notes and estimates.
- `components/ComparisonPanel.tsx` – table view for side-by-side comparison.

The layout is responsive and works on mobile, tablet, and desktop.

## Backend expectation

The frontend expects the backend API to be running at `http://localhost:8000` with the following endpoints:

- `GET /services`
- `GET /services/{id}`
- `GET /categories`

Make sure to start the FastAPI backend before using the frontend.
