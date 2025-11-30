import admin from 'firebase-admin';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (!admin.apps.length) {
  // Initialize Firebase Admin SDK
  // Priority: Application Default Credentials (Cloud Run) > Service Account Key File (local dev)

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT_ID;

  // Check if running on Cloud Run (has metadata server) or using Application Default Credentials
  const isCloudRun = process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT;

  if (isCloudRun || !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    // Use Application Default Credentials (Cloud Run or gcloud auth)
    // This automatically uses the service account attached to Cloud Run
    admin.initializeApp({
      projectId: projectId,
    });
    console.log('Firebase Admin initialized with Application Default Credentials');
  } else {
    // Local development: Use service account key file
    try {
      let serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
      // Handle relative paths
      if (!serviceAccountPath.startsWith('/')) {
        serviceAccountPath = join(__dirname, '..', '..', serviceAccountPath);
      }
      const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: projectId || serviceAccount.project_id,
      });
      console.log('Firebase Admin initialized with service account key file');
    } catch (error) {
      console.error('Error loading service account key file:', error);
      // Fall back to default credentials
      admin.initializeApp({
        projectId: projectId,
      });
      console.log('Firebase Admin initialized with Application Default Credentials (fallback)');
    }
  }
}

export default admin;

