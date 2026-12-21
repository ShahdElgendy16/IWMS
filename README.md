# IWMS — Integrated Workshop Management System

**My role:** Frontend development — connecting the UI to the backend APIs — and project documentation/UML, in a seven-person team.

A management system for a glass workshop covering sales, inventory, production and accounting, with five role-based dashboards (Manager, Sales, Inventory, Accounting, Technician), order tracking and QR-based production tracking.

**Live demo:** https://iwms-workshop.vercel.app/

## Demo login

The live demo runs the real frontend against a seeded demo API (`api/`), so it can be explored without a database. Changes are not persisted and no real data is shown.

| User ID | Role |
| --- | --- |
| `manager` | Manager |
| `sales` | Sales |
| `inventory` | Inventory |
| `accounting` | Accounting |
| `technician` | Technician |

Password for every demo user: `demo1234`

## About this repository

IWMS is a seven-person team project (Advanced Software course). This repository is Shahd Elgendy's fork of the team's canonical repository, [Mostafa1Elgamal/IWMS](https://github.com/Mostafa1Elgamal/IWMS), kept in sync with the latest team version and deployed as the live demo above. Shahd worked on the frontend, connecting the UI to the backend APIs, and documentation/UML.

Team announcement: [LinkedIn post](https://www.linkedin.com/posts/mostafa0elgamal_iwms-documentation-and-the-test-ugcPost-7459340803795197952-ZQHw/)

## Stack

- Frontend: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Recharts
- Backend: Node.js, Express, MongoDB/Mongoose, JWT auth (`IWMS-backend/`)
- Demo deployment: Vercel (frontend + seeded demo API in `api/`)

## Running locally

Frontend:

```bash
npm install
npm run dev
```

Backend (requires MongoDB and a `.env` based on the backend config):

```bash
cd IWMS-backend
npm install
npm start
```

For local development against the Express backend, point `API_BASE_URL` in `src/app/api/client.ts` to `http://localhost:5000/api`.
