# Secure Credentials Storage System

A secure system for storing and retrieving credentials using Google Secret Manager and Google App Check.

## Architecture

- **Front-end:** React app with Vite, Google App Check
- **Backend:** Node.js Express API deployed on Google Cloud Run
- **Storage:** Google Secret Manager (credentials encrypted at rest)
- **Security:** Google App Check (front-end verification), Service Account (backend), Secret Manager (storage)
- **Deployment:** Cloud Run (serverless, auto-scaling)

## Prerequisites

1. Google Cloud Project with:
   - Secret Manager API enabled
   - Cloud Run API enabled (for deployment)
   - Cloud Build API enabled (for automated deployments)
   - Service account with Secret Manager access
   - App Check configured

2. Firebase Project with:
   - App Check configured (no Authentication needed)
   - Front-end app registered
   - reCAPTCHA v3 site key for App Check

## Setup Instructions

### 1. Google Cloud Setup

#### Option A: Automated Setup (Recommended)

Use the setup script to create a service account with strict, minimal permissions:

```bash
cd backend
chmod +x setup-service-account.sh
./setup-service-account.sh [PROJECT_ID] [SERVICE_ACCOUNT_NAME]

# Example:
./setup-service-account.sh your-project-id credentials-backend
```

This script will:
- Create the service account
- Enable required APIs
- Grant only the necessary permissions:
  - `roles/secretmanager.secretAccessor` - Read secrets
  - `roles/secretmanager.secretVersionAdder` - Add versions to secrets
  - `roles/secretmanager.secretCreator` - Create new secrets

#### Option B: Manual Setup

1. Enable Secret Manager API:
   ```bash
   gcloud services enable secretmanager.googleapis.com
   ```

2. Create a service account:
   ```bash
   gcloud iam service-accounts create credentials-backend \
     --display-name="Credentials Storage Backend" \
     --description="Service account for credentials storage backend with minimal permissions"
   ```

3. Grant minimal Secret Manager permissions (write-only):
   ```bash
   PROJECT_ID=your_project_id
   SA_EMAIL="credentials-backend@${PROJECT_ID}.iam.gserviceaccount.com"

   # Grant ability to add versions
   gcloud projects add-iam-policy-binding $PROJECT_ID \
     --member="serviceAccount:$SA_EMAIL" \
     --role="roles/secretmanager.secretVersionAdder"

   # Grant ability to create secrets
   gcloud projects add-iam-policy-binding $PROJECT_ID \
     --member="serviceAccount:$SA_EMAIL" \
     --role="roles/secretmanager.secretCreator"
   ```

   **Note:** This service account has write-only permissions. It cannot read secrets.

#### Create Service Account Key (Local Development Only)

For local development, create and download a key file:

```bash
gcloud iam service-accounts keys create service-account-key.json \
  --iam-account=credentials-backend@YOUR_PROJECT_ID.iam.gserviceaccount.com
```

Place the key file in the `backend/` directory.

**Note:**
- For Cloud Run deployment, you don't need a key file. Cloud Run uses the service account automatically.
- The deploy script will use the service account when deploying to Cloud Run.

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create or select your project
3. Register your web app:
   - Go to Project Settings > Your apps
   - Click "Add app" and select Web
   - Register your app and note the Firebase config
4. Configure App Check:
   - Go to App Check in Firebase Console
   - Click "Get started" or "Add provider"
   - Select reCAPTCHA v3
   - Register your site domain
   - Note your reCAPTCHA site key
   - Register your backend app (for token validation)

### 3. Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration:
   ```
   GOOGLE_CLOUD_PROJECT_ID=your_project_id
   FIREBASE_PROJECT_ID=your_project_id
   GOOGLE_APPLICATION_CREDENTIALS=./service-account-key.json
   PORT=3000
   ```

5. Start the server:
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

### 3.1. Deploy Backend to Cloud Run (Recommended)

Cloud Run provides serverless, auto-scaling deployment with minimal maintenance.

#### Prerequisites for Cloud Run

1. Enable required APIs:
   ```bash
   gcloud services enable run.googleapis.com
   gcloud services enable cloudbuild.googleapis.com
   gcloud services enable secretmanager.googleapis.com
   ```

2. **Use the custom service account:** The deploy script automatically uses the `credentials-backend` service account created in step 1. This service account has strict, minimal permissions.

   If you need to update the service account for an existing Cloud Run service:
   ```bash
   gcloud run services update credentials-backend \
     --service-account=credentials-backend@YOUR_PROJECT_ID.iam.gserviceaccount.com \
     --region europe-west1
   ```

#### Deployment Options

**Option A: Quick Deploy (using deploy script)**

1. Make the deploy script executable:
   ```bash
   chmod +x backend/deploy.sh
   ```

2. Deploy to Cloud Run:
   ```bash
   cd backend
   ./deploy.sh [SERVICE_NAME] [REGION] [PROJECT_ID]

   # Example (default region: europe-west1 for Czech Republic):
   ./deploy.sh credentials-backend europe-west1 your-project-id

   # Or use default (europe-west1):
   ./deploy.sh credentials-backend
   ```

3. Set front-end origin (optional, for CORS):
   ```bash
   gcloud run services update credentials-backend \
     --region europe-west1 \
     --set-env-vars FRONTEND_ORIGIN=https://your-frontend-domain.com
   ```

**Option B: Manual Deploy**

1. Build and deploy:
   ```bash
   cd backend
   gcloud run deploy credentials-backend \
     --source . \
     --platform managed \
     --region europe-west1 \
     --service-account=credentials-backend@your_project_id.iam.gserviceaccount.com \
     --allow-unauthenticated \
     --set-env-vars "GOOGLE_CLOUD_PROJECT_ID=your_project_id,FIREBASE_PROJECT_ID=your_project_id" \
     --set-env-vars "FRONTEND_ORIGIN=https://your-frontend-domain.com" \
     --memory 512Mi \
     --cpu 1 \
     --timeout 300 \
     --max-instances 10 \
     --min-instances 0
   ```

2. Get the service URL:
   ```bash
   gcloud run services describe credentials-backend \
     --region europe-west1 \
     --format 'value(status.url)'
   ```

**Option C: Automated Deploy with Cloud Build**

1. Set up Cloud Build trigger (optional):
   ```bash
   gcloud builds triggers create github \
     --repo-name=your-repo \
     --repo-owner=your-username \
     --branch-pattern="^main$" \
     --build-config=backend/cloudbuild.yaml
   ```

2. Or manually trigger a build:
   ```bash
   cd backend
   gcloud builds submit --config=cloudbuild.yaml
   ```

#### Post-Deployment

1. **Update front-end API URL:**
   Update your front-end `.env` file with the Cloud Run service URL:
   ```bash
   # In frontend/.env
   VITE_BACKEND_API_URL=https://credentials-backend-xxxxx.run.app
   ```

   Replace `xxxxx` with your actual Cloud Run service URL (shown after deployment).

2. **Configure CORS (if needed):**
   If you need to restrict CORS to specific domains:
   ```bash
   gcloud run services update credentials-backend \
     --region us-central1 \
     --set-env-vars FRONTEND_ORIGIN=https://your-frontend-domain.com
   ```

3. **Verify deployment:**
   ```bash
   curl https://credentials-backend-xxxxx.run.app/health
   # Should return: {"status":"ok"}
   ```

#### Region Selection for Czech Republic

For services used in Czech Republic, the recommended region is **`europe-west1` (Belgium)**:

- **Cost-efficient:** Tier 1 pricing (lower cost than Tier 2 regions)
- **Low latency:** Geographically close to Czech Republic
- **Good performance:** Excellent connectivity to Central Europe

**Alternative regions:**
- `europe-west4` (Netherlands) - Also Tier 1, similar cost and latency
- `europe-central2` (Warsaw, Poland) - Closest geographically but Tier 2 pricing (higher cost)

**Pricing Tiers:**
- **Tier 1 (Lower Cost):** `europe-west1` (Belgium), `europe-west4` (Netherlands), `europe-west9` (Paris)
- **Tier 2 (Higher Cost):** `europe-central2` (Warsaw), `europe-west3` (Frankfurt), `europe-west2` (London)

#### Cloud Run Benefits

- **No server management:** Fully managed by Google
- **Auto-scaling:** Scales to zero when idle, scales up automatically
- **Cost-effective:** Pay only for requests (2M free requests/month)
- **Built-in HTTPS:** Automatic SSL certificates
- **Security:** Uses Application Default Credentials (no key files needed)
- **Monitoring:** Integrated with Cloud Monitoring and Logging

#### Important Notes

- **No service account key file needed:** Cloud Run uses Application Default Credentials
- **Environment variables:** Set via `gcloud run services update` or Cloud Console
- **Cold starts:** First request after idle period may take 1-2 seconds
- **Request timeout:** Default 5 minutes (configurable up to 60 minutes)
- **Default region:** Scripts default to `europe-west1` for optimal cost/latency balance

### 4. Front-end Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration:
   ```bash
   # Firebase Configuration (from Firebase Console > Project Settings > Your apps)
   # Only App Check is used - no Firebase Authentication
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_PROJECT_ID=your_project_id

   # reCAPTCHA v3 Site Key (from Firebase Console > App Check)
   VITE_RECAPTCHA_SITE_KEY=your_recaptcha_v3_site_key

   # Backend API URL
   # Local: http://localhost:3000
   # Production: https://credentials-backend-xxxxx.run.app
   VITE_BACKEND_API_URL=http://localhost:3000
   ```

   **Where to find these values:**
   - **Firebase config:** Firebase Console > Project Settings > Your apps > Web app config
   - **reCAPTCHA site key:** Firebase Console > App Check > reCAPTCHA v3 provider
   - **Backend URL:** After deploying to Cloud Run, use the service URL

   **Note:** Firebase Authentication is NOT used. Only App Check is required for security.

5. Start development server:
   ```bash
   npm run dev
   ```

6. Build for production:
   ```bash
   npm run build
   ```

## Usage

### Storing Credentials

1. Visit the front-end URL with a `chatId` parameter:
   ```
   http://localhost:5173/?chatId=your-chat-id
   ```

2. Enter login and password credentials in the form

3. Click "Store Credentials" - credentials will be securely stored in Google Secret Manager
   - App Check automatically verifies the request comes from a legitimate app
   - No user authentication required

**Note:** This backend service only stores credentials. Credential retrieval is handled by a separate service with appropriate read permissions.

### API Endpoints

#### POST /api/credentials
Store credentials for a chatId.

**Headers:**
- `X-Firebase-AppCheck: <app-check-token>` (required)

**Body:**
```json
{
  "chatId": "your-chat-id",
  "login": "username",
  "password": "password"
}
```

**Response:**
```json
{
  "message": "Credentials stored successfully",
  "chatId": "your-chat-id"
}
```

**Note:** This service only provides the store endpoint. Credential retrieval is handled by a separate service.

## Security Features

1. **Transport Security:** All API calls use HTTPS (required for App Check)
2. **App Check:** Validates requests come from legitimate, registered apps
   - Prevents bot traffic and unauthorized access
   - No secrets in front-end code
   - Google-managed token security
3. **Backend Security:** Service account with strict, write-only IAM permissions
   - Service account credentials never exposed to front-end
   - **Principle of Least Privilege:** Only grants write permissions (no read access):
     - `secretmanager.secretVersionAdder` - Add versions to secrets
     - `secretmanager.secretCreator` - Create new secrets
   - **Write-only access:** Cannot read or retrieve credentials (handled by separate service)
   - No admin or broad permissions
   - IAM roles restrict access to Secret Manager write operations only
4. **Storage Security:** Google Secret Manager encrypts data at rest automatically
5. **No User Authentication:** App Check provides sufficient security without user login

## Project Structure

```
datova-schranka-credentials/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CredentialsForm.jsx
│   │   ├── config/
│   │   │   └── firebase.js
│   │   ├── services/
│   │   │   ├── appCheck.js
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── firebaseAdmin.js
│   │   │   └── secretManager.js
│   │   ├── middleware/
│   │   │   └── appCheck.js
│   │   ├── routes/
│   │   │   └── credentials.js
│   │   ├── services/
│   │   │   └── secretManager.js
│   │   └── server.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── deploy.sh
│   ├── cloudbuild.yaml
│   └── package.json
└── README.md
```

## Troubleshooting

### Backend Issues

- **"App Check token is required"**: Ensure front-end is sending App Check token in `X-Firebase-AppCheck` header
- **"Invalid App Check token"**: Verify App Check is configured correctly in Firebase Console
- **Secret Manager errors**: Check service account has proper IAM permissions
  - For Cloud Run: Verify the default compute service account has Secret Manager access
  - For local dev: Verify service account key file path and format
- **Cloud Run deployment errors**:
  - Ensure Cloud Run API is enabled
  - Check that the service account has Secret Manager permissions
  - Verify environment variables are set correctly
- **CORS errors**: Update `FRONTEND_ORIGIN` environment variable in Cloud Run

### Front-end Issues

- **App Check token errors**: Verify reCAPTCHA site key in `.env` file and App Check configuration
- **API calls failing**: Verify `VITE_BACKEND_API_URL` is correct
- **CORS errors**: Ensure backend CORS is configured to allow your front-end origin
- **reCAPTCHA not loading**: Check domain is registered in reCAPTCHA console

## Notes

- Credentials are stored in Secret Manager with the naming pattern: `credentials-{chatId}`
- Each storage operation creates a new secret version (Secret Manager maintains version history)
- The system requires App Check tokens for all API requests (no user authentication needed)
- App Check tokens are automatically refreshed by the Firebase SDK
- **Cloud Run deployment:**
  - Uses Application Default Credentials (no key files needed)
  - Automatically scales based on traffic
  - Built-in HTTPS and monitoring
  - Free tier: 2 million requests/month
- **Local development:** Requires service account key file in `backend/` directory
- Backend uses service account to access Secret Manager (credentials never exposed to front-end)

