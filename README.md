<div align="center">

# 📄 ResuMatch

### AI-Powered Resume Tailoring & ATS Scoring Platform

[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_DB-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/Gemini_API-AI_Tailoring-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<p align="center">
  <b>ResuMatch</b> parses a candidate's master CV (PDF, DOCX, or plain text), analyzes target job descriptions, computes composite ATS similarity & keyword match scores using ONNX sentence-transformers, and generates tailored resumes exported as clean PDFs.
</p>

</div>

---

## 📸 Product Showcase

| 🏠 Landing & Workflow Overview | 📊 Returning User Dashboard |
| :---: | :---: |
| <img src="docs/design/resumatch_landing_page_refined/screen.png" alt="ResuMatch Landing Page" width="100%" /> | <img src="docs/design/resumatch_dashboard_returning_user/screen.png" alt="ResuMatch Dashboard" width="100%" /> |
| **3-Step Guided Resume Tailoring Flow** | **Quick Stats, Active Master CV & Recent Tailors** |

| 🎯 ATS Score & Tailored Results | 🗂️ Tailoring History |
| :---: | :---: |
| <img src="docs/design/resumatch_results_step_3/screen.png" alt="ResuMatch Tailored Results" width="100%" /> | <img src="docs/design/resumatch_tailoring_history/screen.png" alt="ResuMatch History" width="100%" /> |
| **Before/After ATS Scoring & Keyword Breakdown** | **Paginated Job-by-Job Tailoring Archive** |

---

## ✨ Key Features

- **Multi-Format CV Parsing**: Upload PDF (`pdf-parse`), DOCX (`mammoth`), or raw text; extracts structured JSON profiles via Gemini.
- **Hybrid ATS Scoring Engine**: Pre-warms local ONNX sentence-transformer embeddings (`@xenova/transformers`) combined with exact keyword matching to score resumes before and after tailoring.
- **Asynchronous Tailoring Pipeline**: Queues tailoring jobs (`processing_jobs`) with real-time progress polling (`progressStep` / `progressTotal`) and non-blocking worker execution.
- **Print-Ready PDF Export**: Renders tailored CV JSON into downloadable PDFs using Puppeteer.
- **Security & Auth**: Supabase JWT authentication middleware, `helmet` security headers, Zod validation, and per-user rate limiting (`express-rate-limit`).

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client["🌐 Next.js 16 Frontend (App Router + Zustand)"]
    SupaAuth["🔐 Supabase Auth (JWT)"]
    API["⚡ Express + TypeScript API (port 3001)"]
    Scorer["🧠 ONNX Sentence-Transformers (@xenova/transformers)"]
    Gemini["✨ Google Gemini API"]
    Worker["⚙️ Async Tailor Worker + Puppeteer PDF"]
    DB[("🗄️ Supabase Postgres")]

    Client -->|JWT Bearer| SupaAuth
    Client -->|REST Requests| API
    API -->|Parse CV & Analyze JD| Gemini
    API -->|Composite ATS Score| Scorer
    API -->|Enqueue Job| Worker
    Worker -->|Persist CVs & Jobs| DB
```

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Service health check |
| `POST` | `/api/cv/upload` | Upload PDF/DOCX/TXT or pasted CV text and parse to JSON |
| `GET` | `/api/cv/active` | Retrieve the user's active master CV |
| `POST` | `/api/tailor/analyze` | Analyze a job description and compute baseline ATS score |
| `POST` | `/api/tailor/start` | Start an asynchronous CV tailoring job |
| `GET` | `/api/tailor/status/:jobId` | Poll tailoring job progress |
| `GET` | `/api/tailor/:tailoredCvId/pdf` | Download tailored resume as PDF |
| `GET` | `/api/tailor/history` | List paginated tailoring history |

---

## 📁 Repository Structure

```text
resumatch/
├── frontend/       # Next.js 16 + React 19 + Tailwind CSS v4 + Zustand UI
├── backend/        # Express + TypeScript API, Gemini, ONNX scorer & Puppeteer worker
├── supabase/       # Database schema & migrations
└── docs/design/    # UI design system & screen specifications
```

---

## 🚀 Quickstart Guide

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and GEMINI_API_KEY
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and backend URL
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## 📝 License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for more information.
