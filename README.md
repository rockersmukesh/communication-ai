# SpeakWise AI

> AI-powered English Communication Coach — Real-time voice conversations with detailed performance feedback.

---

## Quick Start

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in **Chrome** or **Edge** (required for Web Speech API).

---

## Configuration (Optional)

Copy `backend/.env.example` to `backend/.env` and fill in your keys:

```env
GEMINI_API_KEY=your_key_from_aistudio.google.com
AZURE_SPEECH_KEY=your_azure_key
AZURE_SPEECH_REGION=eastus
```

Without keys, the app runs in **Simulation Mode** (fully functional, no API costs).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS v4, Framer Motion |
| Icons | Lucide React |
| Routing | React Router v7 |
| Backend | FastAPI, Uvicorn, Python 3.13 |
| AI | Gemini 1.5 Flash (via google-generativeai) |
| Voice | Azure AI Speech SDK / Web Speech API (fallback) |

---

## Features

- 🎤 **Real-time Voice Conversations** with Web Speech API (or Azure Speech SDK)
- 🧠 **AI Coaching Personas** — Sarah (Basic), Alex (Intermediate), Mr. Vance (Professional)
- 📊 **Detailed Evaluation Reports** — Grammar, Vocabulary, Fluency, Confidence, Articulation
- 🌙 **Dark / Light Mode** with persistent preference
- 📱 **Fully Responsive** design
- ⚡ **Simulation Mode** — works without any API keys
- 📄 **Downloadable Reports** (TXT format)

---

## Project Structure

```
communication-ai/
├── backend/
│   ├── app/
│   │   ├── main.py           # API routes
│   │   ├── config.py         # Settings
│   │   ├── schemas.py        # Pydantic models
│   │   └── services/
│   │       ├── gemini.py     # LLM logic
│   │       └── azure_speech.py
│   └── requirements.txt
└── frontend/
    └── src/
        ├── pages/            # 4 main pages
        ├── components/       # Reusable UI components
        └── services/         # API + Speech clients
```
