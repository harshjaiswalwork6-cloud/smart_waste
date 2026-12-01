# SmartWaste Architecture

## Overview

SmartWaste is organized as a frontend application and a backend API.

```text
Browser
  |
  v
React + Vite frontend
  |
  | HTTP requests (Axios)
  v
Express backend
  |
  | Mongoose
  v
MongoDB
```

## Frontend

The `frontend/` directory contains the React application. Its `src/` directory includes the application entry points and API client modules. API modules are grouped by feature, including authentication, scrap listings, pickups, partners, payments, and administration.

## Backend

The `backend/` directory contains the Express application:

- `config/` - database configuration
- `controllers/` - request handling and feature logic
- `middleware/` - authentication, role checks, uploads, and error handling
- `models/` - Mongoose data models
- `routes/` - API route definitions
- `utils/` - shared response helpers

## Main API areas

The backend route groups cover authentication, scrap, pickup requests, administration, recycling partners, and payments. Refer to `API_DOCS.md` for the endpoint-level contract.

## Configuration and secrets

Runtime configuration belongs in environment variables. Keep real credentials in local environment files and out of source control. The frontend provides an `.env.example` file as a configuration reference.
