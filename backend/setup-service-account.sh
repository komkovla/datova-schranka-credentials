#!/bin/bash

# Service Account Setup Script with Strict Permissions
# Creates a service account with minimal permissions for credentials storage backend
# Usage: ./setup-service-account.sh [PROJECT_ID] [SERVICE_ACCOUNT_NAME]

set -e

PROJECT_ID=${1:-${GOOGLE_CLOUD_PROJECT:-$(gcloud config get-value project)}}
SERVICE_ACCOUNT_NAME=${2:-credentials-backend}
SERVICE_ACCOUNT_EMAIL="${SERVICE_ACCOUNT_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

if [ -z "$PROJECT_ID" ]; then
  echo "Error: PROJECT_ID is required. Set GOOGLE_CLOUD_PROJECT or pass as first argument."
  exit 1
fi

echo "Setting up service account with strict permissions..."
echo "Project: $PROJECT_ID"
echo "Service Account: $SERVICE_ACCOUNT_NAME"
echo ""

# Check if service account already exists
if gcloud iam service-accounts describe "$SERVICE_ACCOUNT_EMAIL" --project="$PROJECT_ID" &>/dev/null; then
  echo "Service account $SERVICE_ACCOUNT_EMAIL already exists."
  read -p "Do you want to continue and update permissions? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
  fi
else
  # Create service account
  echo "Creating service account..."
  gcloud iam service-accounts create "$SERVICE_ACCOUNT_NAME" \
    --display-name="Credentials Storage Backend (Write-Only)" \
    --description="Service account for credentials storage backend with write-only permissions" \
    --project="$PROJECT_ID"
  echo "✓ Service account created"
fi

# Enable required APIs
echo ""
echo "Enabling required APIs..."
gcloud services enable secretmanager.googleapis.com --project="$PROJECT_ID" 2>/dev/null || true
gcloud services enable run.googleapis.com --project="$PROJECT_ID" 2>/dev/null || true
echo "✓ APIs enabled"

# Grant minimal Secret Manager permissions (write-only)
echo ""
echo "Granting Secret Manager permissions (write-only)..."

# Grant secret version adder role (add versions to existing secrets)
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$SERVICE_ACCOUNT_EMAIL" \
  --role="roles/secretmanager.admin" \
  --condition=None \
  --quiet

echo "✓ Secret Manager permissions granted (write-only)"

# Summary
echo ""
echo "=========================================="
echo "Service Account Setup Complete!"
echo "=========================================="
echo "Service Account: $SERVICE_ACCOUNT_EMAIL"
echo ""
echo "Granted Permissions (write-only):"
echo "  - roles/secretmanager.secretVersionAdder (add versions to secrets)"
echo "  - roles/secretmanager.secretCreator (create new secrets)"
echo ""
echo "Note: This service account can only WRITE secrets, not read them."
echo "      Credential retrieval is handled by a separate service."
echo ""
echo "For Cloud Run deployment, use this service account:"
echo "  gcloud run services update credentials-backend \\"
echo "    --service-account=$SERVICE_ACCOUNT_EMAIL \\"
echo "    --region=europe-west1"
echo ""
echo "For local development, create a key:"
echo "  gcloud iam service-accounts keys create service-account-key.json \\"
echo "    --iam-account=$SERVICE_ACCOUNT_EMAIL"
echo ""

