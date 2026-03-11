#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
#  deploy.sh — Manual GCP Cloud Run deployment script
#  Usage: ./deploy.sh [api|worker|all]   (defaults to "all")
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

# Load variables from .env if it exists
if [ -f .env ]; then
  set -a && source .env && set +a
fi

TARGET="${1:-all}"

# ── Required variables check ─────────────────────────────────────────────────
: "${GCP_PROJECT_ID:?Please set GCP_PROJECT_ID in your .env or environment}"
: "${GCP_REGION:=us-central1}"
: "${API_SERVICE_NAME:=ai-scraper-api}"
: "${WORKER_SERVICE_NAME:=ai-scraper-worker}"

REGISTRY="gcr.io/${GCP_PROJECT_ID}"

echo "▶  Project  : ${GCP_PROJECT_ID}"
echo "▶  Region   : ${GCP_REGION}"
echo "▶  Registry : ${REGISTRY}"
echo ""

# ── Configure Docker to use GCloud credentials ───────────────────────────────
gcloud auth configure-docker --quiet

# ────────────────────────────────────────────────────────────────────────────
deploy_api() {
  echo "━━━ Building & Deploying FastAPI API ━━━"
  IMAGE="${REGISTRY}/${API_SERVICE_NAME}:latest"

  docker build --platform linux/amd64 -t "${IMAGE}" ./backend-python
  docker push "${IMAGE}"

  gcloud run deploy "${API_SERVICE_NAME}" \
    --image "${IMAGE}" \
    --region "${GCP_REGION}" \
    --project "${GCP_PROJECT_ID}" \
    --platform managed \
    --allow-unauthenticated \
    --port 8000 \
    --set-env-vars "DATABASE_URL=${DATABASE_URL},JWT_SECRET=${JWT_SECRET}" \
    --quiet

  API_URL=$(gcloud run services describe "${API_SERVICE_NAME}" \
    --region "${GCP_REGION}" --project "${GCP_PROJECT_ID}" \
    --format "value(status.url)")
  echo "✅  API deployed → ${API_URL}"
  # Store for worker deployment
  export DEPLOYED_COORDINATOR_URL="${API_URL/https:\/\//wss:\/\/}"
}

# ────────────────────────────────────────────────────────────────────────────
deploy_worker() {
  echo "━━━ Building & Deploying Node Worker ━━━"
  IMAGE="${REGISTRY}/${WORKER_SERVICE_NAME}:latest"

  # Build from the monorepo root so COPY can reach ai-browser-agent
  docker build --platform linux/amd64 -t "${IMAGE}" -f backend/Dockerfile.worker .
  docker push "${IMAGE}"

  # Get the coordinator URL if not already set
  COORD_URL="${DEPLOYED_COORDINATOR_URL:-${COORDINATOR_URL:-}}"

  gcloud run deploy "${WORKER_SERVICE_NAME}" \
    --image "${IMAGE}" \
    --region "${GCP_REGION}" \
    --project "${GCP_PROJECT_ID}" \
    --platform managed \
    --no-allow-unauthenticated \
    --set-env-vars "GEMINI_API_KEY=${GEMINI_API_KEY:-},COORDINATOR_URL=${COORD_URL}" \
    --quiet

  echo "✅  Worker image deployed → ${REGISTRY}/${WORKER_SERVICE_NAME}:latest"
}

# ────────────────────────────────────────────────────────────────────────────
case "${TARGET}" in
  api)    deploy_api ;;
  worker) deploy_worker ;;
  all)    deploy_api && deploy_worker ;;
  *)
    echo "Usage: ./deploy.sh [api|worker|all]"
    exit 1
    ;;
esac

echo ""
echo "🎉  Deployment complete!"
