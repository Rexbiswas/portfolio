import { Router } from 'express';
import { handleOsAiHealth, handleOsAiStream } from '../controllers/osAiController.js';
import { validateOsAiRequest } from '../middleware/validateRequest.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = Router();
const osAiRateLimiter = createRateLimiter();

router.get('/health', handleOsAiHealth);
router.post('/', osAiRateLimiter, validateOsAiRequest, handleOsAiStream);

export default router;
