# AI Visual Scraper 🚀

A powerful web automation and scraping tool powered by FastAPI (Python), Node.js (AI Browser Agent), and React (Frontend).

---

## 🛠️ Local Development Setup

To get the entire application running on your machine, follow these steps:

### 1. Prerequisites
Ensure you have the following installed:
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Required for Backend & Worker)
*   [Node.js 20+](https://nodejs.org/) (Required for Frontend)

### 2. Setup Environment Variables
Clone the repo and create your environment files from the templates:
```bash
# Root (Backend) secrets
cp .env.example .env

# Frontend configuration
cp frontend/.env.example frontend/.env.local
```
> [!IMPORTANT]
> Edit `.env` and add your `DATABASE_URL`, `JWT_SECRET`, and `GEMINI_API_KEY`.

### 3. Start the Backend Services
Running Docker Compose will start the FastAPI server and the Node.js Browser Worker together.
```bash
docker compose up --build
```

### 4. Start the Frontend
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Visit the app at: **http://localhost:5173**

---

## 🧠 The Architecture

The application is split into three main components:

### 1. The Frontend (React + Vite)
The website runs on `http://localhost:5173`. It talks to the backend based on your `frontend/.env.local` settings:

*   **To talk to Local Docker:** Set `VITE_API_URL=http://localhost:8000`
*   **To talk to Cloud:** Set `VITE_API_URL=https://your-api-service-url.a.run.app`

### 2. The Backend Options
You can run the "brains" of the app in three different ways:

| Method | Access URL | Description |
| :--- | :--- | :--- |
| **Local Python** | `localhost:8000` | Run `uvicorn main:app --reload` in `backend-python`. **Fastest for Python-only logic changes.** |
| **Docker (Local)** | `localhost:8000` | Run `docker compose up`. **Mimics production exactly.** Runs the API + Browser Worker. |
| **Cloud (GCP)** | `https://your-app.run.app` | **Live production environment.** Hosted on Google Cloud Run. |

### 3. The Worker (Node.js)
The Worker is a separate service that manages the headless Chromium browser and the AI agent. It connects to the Backend via WebSockets to stream the browser screen to the frontend.

---

## 🚀 Deployment to GCP

To deploy new changes to Google Cloud, use the provided deployment script:
```bash
./deploy.sh all
```
*Make sure you have `gcloud` authenticated and the correct `GCP_PROJECT_ID` set in your `.env`.*

---

## 🌐 Production Services

Once deployed, your services will be available at:
*   **FastAPI API:** `https://<api-service-name>-<random-hash>.run.app`
*   **Interactive API Docs:** `https://<api-service-name>-<random-hash>.run.app/docs`
*   **Node.js Worker:** `https://<worker-service-name>-<random-hash>.run.app`
