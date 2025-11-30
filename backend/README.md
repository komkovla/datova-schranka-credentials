# Backend - Credentials Storage API (Write-Only)

## Overview

This backend service provides a **write-only** API for storing credentials in Google Secret Manager. It can only create and update secrets, but cannot read or retrieve them. Credential retrieval is handled by a separate service with appropriate read permissions.

## API Endpoint

### POST /api/credentials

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

## Implementation Details

The `storeCredentials` function is implemented in `src/services/secretManager.js`:

- Creates secrets dynamically based on `chatId`
- Adds new versions to existing secrets
- Uses write-only permissions (cannot read secrets)

## Security Considerations

1. **App Check Validation:** All requests require valid App Check tokens
   - Ensures requests come from legitimate, registered apps
   - Prevents bot traffic and unauthorized access

2. **Write-Only Permissions:** Service account has minimal permissions
   - `roles/secretmanager.secretVersionAdder` - Add versions
   - `roles/secretmanager.secretCreator` - Create secrets
   - **No read access** - Cannot retrieve credentials

3. **HTTPS Required:** All API calls use HTTPS (required for App Check)

4. **No User Authentication:** App Check provides sufficient security

## Testing

Test the store endpoint:

```bash
# Start the server
npm start

# Test storing credentials (requires App Check token)
curl -X POST http://localhost:3000/api/credentials \
  -H "Content-Type: application/json" \
  -H "X-Firebase-AppCheck: YOUR_APP_CHECK_TOKEN" \
  -d '{
    "chatId": "test-chat-id",
    "login": "testuser",
    "password": "testpass"
  }'
```

## Architecture

- **Write-Only Service:** This backend only stores credentials
- **Separate Read Service:** Credential retrieval is handled by a different service with read permissions
- **Security:** Separation of concerns - write and read operations are isolated

