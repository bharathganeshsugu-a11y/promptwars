#!/bin/bash

# The Assembler - Cloud Run Deployment Script
# Usage: ./deploy.sh [project-id] [gemini-api-key]

set -e

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID=${1:-""}
GEMINI_API_KEY=${2:-""}
REGION="asia-south1"
REPO_NAME="assembler-repo"
SERVICE_NAME="assembler"
IMAGE_NAME="$REGION-docker.pkg.dev/$PROJECT_ID/$REPO_NAME/$SERVICE_NAME"

# Functions
print_header() {
  echo -e "${BLUE}=== $1 ===${NC}"
}

print_success() {
  echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
  echo -e "${RED}✗ $1${NC}"
  exit 1
}

print_warning() {
  echo -e "${YELLOW}⚠ $1${NC}"
}

# Validation
if [ -z "$PROJECT_ID" ]; then
  print_error "Project ID is required. Usage: ./deploy.sh [project-id] [gemini-api-key]"
fi

if [ -z "$GEMINI_API_KEY" ]; then
  print_warning "Gemini API key not provided. You'll need to set it after deployment."
fi

# Step 1: Set GCP Project
print_header "Setting up Google Cloud Project"
gcloud config set project "$PROJECT_ID" || print_error "Failed to set project"
print_success "Project set to $PROJECT_ID"

# Step 2: Enable APIs
print_header "Enabling required GCP APIs"
gcloud services enable run.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  || print_error "Failed to enable APIs"
print_success "APIs enabled"

# Step 3: Create Artifact Registry
print_header "Setting up Artifact Registry"
if gcloud artifacts repositories describe "$REPO_NAME" \
  --location="$REGION" \
  --project="$PROJECT_ID" \
  &>/dev/null; then
  print_success "Repository $REPO_NAME already exists"
else
  gcloud artifacts repositories create "$REPO_NAME" \
    --repository-format=docker \
    --location="$REGION" \
    --description="Docker repository for The Assembler" \
    || print_error "Failed to create repository"
  print_success "Created repository $REPO_NAME"
fi

# Step 4: Configure Docker authentication
print_header "Configuring Docker authentication"
gcloud auth configure-docker "$REGION-docker.pkg.dev" \
  --quiet \
  || print_error "Failed to configure Docker"
print_success "Docker configured"

# Step 5: Build Docker image
print_header "Building Docker image"
echo "Building image: $IMAGE_NAME:latest"
docker build -t "$IMAGE_NAME:latest" . \
  || print_error "Failed to build Docker image"
print_success "Docker image built"

# Step 6: Push to Artifact Registry
print_header "Pushing image to Artifact Registry"
docker push "$IMAGE_NAME:latest" \
  || print_error "Failed to push image"
print_success "Image pushed to $IMAGE_NAME"

# Step 7: Create/Update Secret for API Key
if [ -n "$GEMINI_API_KEY" ]; then
  print_header "Setting up API key in Secret Manager"
  
  # Check if secret exists
  if gcloud secrets describe gemini-api-key \
    --project="$PROJECT_ID" \
    &>/dev/null; then
    print_warning "Secret gemini-api-key already exists, updating..."
    echo -n "$GEMINI_API_KEY" | \
      gcloud secrets versions add gemini-api-key \
      --data-file=- \
      --project="$PROJECT_ID" \
      || print_error "Failed to update secret"
  else
    echo -n "$GEMINI_API_KEY" | \
      gcloud secrets create gemini-api-key \
      --data-file=- \
      --replication-policy="automatic" \
      --project="$PROJECT_ID" \
      || print_error "Failed to create secret"
  fi
  
  print_success "API key configured in Secret Manager"
fi

# Step 8: Deploy to Cloud Run
print_header "Deploying to Cloud Run"

DEPLOY_ARGS=(
  "run"
  "deploy"
  "$SERVICE_NAME"
  "--image=$IMAGE_NAME:latest"
  "--platform=managed"
  "--region=$REGION"
  "--allow-unauthenticated"
  "--memory=2Gi"
  "--cpu=2"
  "--timeout=3600"
  "--concurrency=80"
  "--max-instances=100"
  "--project=$PROJECT_ID"
  "--quiet"
)

# Add API key from secret if it exists
if [ -n "$GEMINI_API_KEY" ]; then
  DEPLOY_ARGS+=("--update-secrets=NEXT_PUBLIC_GEMINI_API_KEY=gemini-api-key:latest")
fi

gcloud "${DEPLOY_ARGS[@]}" \
  || print_error "Failed to deploy to Cloud Run"

print_success "Deployed to Cloud Run"

# Step 9: Get Service URL
print_header "Deployment Summary"
SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" \
  --platform=managed \
  --region="$REGION" \
  --project="$PROJECT_ID" \
  --format='value(status.url)')

print_success "The Assembler is live!"
echo ""
echo -e "${GREEN}Service URL: ${BLUE}$SERVICE_URL${NC}"
echo -e "${GREEN}Region: ${BLUE}$REGION${NC}"
echo -e "${GREEN}Project: ${BLUE}$PROJECT_ID${NC}"
echo ""

# Step 10: Testing instructions
print_header "Testing Your Deployment"
echo "Test the API with:"
echo ""
echo "curl -X POST $SERVICE_URL/api/optimize \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{
echo '    \"fullName\": \"Test User\",'\""
echo "    \"email\": \"test@example.com\",\"" 
echo "    \"currentRole\": \"Engineer\""
echo "  }'"
echo ""

# Step 11: View logs
print_header "Next Steps"
echo "1. Open in browser: $SERVICE_URL"
echo "2. View logs: gcloud run services logs read $SERVICE_NAME --region $REGION"
echo "3. Update env vars: gcloud run deploy $SERVICE_NAME --region $REGION --update-env-vars KEY=value"
echo "4. See metrics: gcloud monitoring dashboards list"
echo ""

print_success "Deployment complete! 🚀"
