import express from 'express';
import { verifyAppCheck } from '../middleware/appCheck.js';
import { storeCredentials } from '../services/secretManager.js';

const router = express.Router();

/**
 * POST /api/credentials
 * Store credentials for a chatId
 * Requires: App Check token and { chatId, login, password } in body
 */
router.post('/', verifyAppCheck, async (req, res, next) => {
  try {
    const { chatId, login, password } = req.body;

    // Validate input
    if (!chatId || !login || !password) {
      return res.status(400).json({
        message: 'chatId, login, and password are required',
      });
    }

    // Validate chatId format (basic validation)
    if (typeof chatId !== 'string' || chatId.trim().length === 0) {
      return res.status(400).json({
        message: 'chatId must be a non-empty string',
      });
    }

    // Store credentials
    await storeCredentials(chatId, login, password);

    res.status(201).json({
      message: 'Credentials stored successfully',
      chatId,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

