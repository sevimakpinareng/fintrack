import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import * as budgetController from './budgets.controller.js';
import { upsertBudgetSchema } from './budgets.schema.js';

const router = Router();

// All budget routes require authentication.
router.use(requireAuth);

router.get('/', asyncHandler(budgetController.list));
router.put('/:month', validateBody(upsertBudgetSchema), asyncHandler(budgetController.upsert));
// More specific route before the generic ":month" one.
router.get('/:month/summary', asyncHandler(budgetController.getSummary));
router.get('/:month', asyncHandler(budgetController.getStatus));
router.delete('/:month', asyncHandler(budgetController.remove));

export default router;
