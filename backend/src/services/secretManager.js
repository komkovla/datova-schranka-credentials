import { client, PROJECT_ID } from '../config/secretManager.js';

/**
 * Store credentials in Secret Manager
 * @param {string} chatId - The chat ID to associate with the credentials
 * @param {string} login - The login/username
 * @param {string} password - The password
 */
export async function storeCredentials(chatId, login, password) {
  const secretName = `credentials-${chatId}`;
  const secretPath = `projects/${PROJECT_ID}/secrets/${secretName}`;
  const credentials = JSON.stringify({ login, password });

  try {
    // Try to create the secret first
    // If it already exists, we'll catch the error and proceed to add version
    try {
      await client.createSecret({
        parent: `projects/${PROJECT_ID}`,
        secretId: secretName,
        secret: {
          replication: {
            automatic: {},
          },
        },
      });
    } catch (error) {
      // If secret already exists (ALREADY_EXISTS = 6), that's fine, continue
      // Otherwise, rethrow the error
      if (error.code !== 6) { // ALREADY_EXISTS
        throw error;
      }
      // Secret already exists, continue to add version
    }

    // Add a new version with the credentials
    const [version] = await client.addSecretVersion({
      parent: secretPath,
      payload: {
        data: Buffer.from(credentials, 'utf8'),
      },
    });

    return version;
  } catch (error) {
    console.error('Error storing credentials:', error);
    throw new Error(`Failed to store credentials: ${error.message}`);
  }
}

