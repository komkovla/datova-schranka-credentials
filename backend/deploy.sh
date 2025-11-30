#!/bin/bash

# Cloud Run Deployment Script
# Usage: ./deploy.sh [SERVICE_NAME] [REGION] [PROJECT_ID]
#
# Default region: europe-west1 (Belgium) - Tier 1 pricing, cost-efficient for Czech Republic
# Alternative Tier 1 regions: europe-west4 (Netherlands), europe-west9 (Paris)

set -e

SERVICE_NAME=${1:-credentials-backend}
# Default to europe-west1 (Belgium) - Tier 1 pricing, cost-efficient for Czech Republic
REGION=${2:-europe-west1}
PROJECT_ID=${3:-${GOOGLE_CLOUD_PROJECT:-$(gcloud config get-value project)}}

if [ -z "$PROJECT_ID" ]; then
  echo "Error: PROJECT_ID is required. Set GOOGLE_CLOUD_PROJECT or pass as third argument."
  exit 1
fi

echo "Deploying to Cloud Run..."
echo "Service: $SERVICE_NAME"
echo "Region: $REGION"
echo "Project: $PROJECT_ID"

# Service account for Cloud Run (optional, defaults to compute service account)
SERVICE_ACCOUNT=${SERVICE_ACCOUNT:-credentials-backend@${PROJECT_ID}.iam.gserviceaccount.com}

# Build and deploy to Cloud Run
gcloud run deploy $SERVICE_NAME \
  --source . \
  --platform managed \
  --region $REGION \
  --project $PROJECT_ID \
  --service-account=$SERVICE_ACCOUNT \
  --allow-unauthenticated \
  --set-env-vars "GOOGLE_CLOUD_PROJECT_ID=$PROJECT_ID,FIREBASE_PROJECT_ID=$PROJECT_ID" \
  --set-env-vars "FRONTEND_ORIGIN=${FRONTEND_ORIGIN:-*}" \
  --memory 512Mi \
  --cpu 1 \
  --timeout 300 \
  --max-instances 10 \
  --min-instances 0

echo "Deployment complete!"
echo "Service URL: $(gcloud run services describe $SERVICE_NAME --region $REGION --project $PROJECT_ID --format 'value(status.url)')"

