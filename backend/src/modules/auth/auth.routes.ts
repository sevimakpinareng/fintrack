import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import * as authController from './auth.controller.js';
import { credentialsSchema } from './auth.schema.js';

const router = Router();

router.post('/register', validateBody(credentialsSchema), asyncHandler(authController.register));
router.post('/login', validateBody(credentialsSchema), asyncHandler(authController.login));
router.get('/me', requireAuth, asyncHandler(authController.me));

export default router;
