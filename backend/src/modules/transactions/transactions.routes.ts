import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import * as transactionController from './transactions.controller.js';
import { createTransactionSchema, updateTransactionSchema } from './transactions.schema.js';

const router = Router();

// All transaction routes require authentication.
router.use(requireAuth);

router.get('/', asyncHandler(transactionController.list));
router.post('/', validateBody(createTransactionSchema), asyncHandler(transactionController.create));
router.get('/:id', asyncHandler(transactionController.getOne));
router.patch(
  '/:id',
  validateBody(updateTransactionSchema),
  asyncHandler(transactionController.update),
);
router.delete('/:id', asyncHandler(transactionController.remove));

export default router;
