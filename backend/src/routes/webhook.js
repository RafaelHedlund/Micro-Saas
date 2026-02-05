import express from 'express';
import { handleWebhook } from '../controllers/webhookController.js';

const router = express.Router();

// Endpoint desativado na versão pública
router.post('/', handleWebhook);

export default router;
