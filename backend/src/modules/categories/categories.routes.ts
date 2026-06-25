import { Router } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';
import * as categoryController from './categories.controller.js';
import { createCategorySchema, updateCategorySchema } from './categories.schema.js';

const router = Router();

// All category routes require authentication.
router.use(requireAuth);

router.get('/', asyncHandler(categoryController.list));
router.post('/', validateBody(createCategorySchema), asyncHandler(categoryController.create));
router.patch('/:id', validateBody(updateCategorySchema), asyncHandler(categoryController.rename));
router.delete('/:id', asyncHandler(categoryController.remove));

export default router;
