import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import dotenv from 'dotenv';

dotenv.config();

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT_ID;

if (!PROJECT_ID) {
  throw new Error('GOOGLE_CLOUD_PROJECT_ID environment variable is required');
}

const client = new SecretManagerServiceClient();

export { client, PROJECT_ID };

