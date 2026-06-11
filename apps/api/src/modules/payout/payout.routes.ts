import { Router } from 'express';
import { asyncHandler } from '../../http/asyncHandler.js';
import { authenticate, requireOrganizerApproved } from '../../middleware/authn.js';
import * as ctrl from './payout.controller.js';

export const payoutRouter = Router();

const guard = [authenticate, requireOrganizerApproved] as const;

payoutRouter.get('/organizer/bank-accounts', ...guard, asyncHandler(ctrl.listBankAccounts));
payoutRouter.post('/organizer/bank-accounts', ...guard, asyncHandler(ctrl.createBankAccount));
payoutRouter.put('/organizer/bank-accounts/:id', ...guard, asyncHandler(ctrl.updateBankAccount));
payoutRouter.get('/organizer/promptpay-profile', ...guard, asyncHandler(ctrl.getPromptpay));
payoutRouter.post('/organizer/promptpay-profile', ...guard, asyncHandler(ctrl.savePromptpay));
payoutRouter.get('/organizer/promptpay-qr', ...guard, asyncHandler(ctrl.getPromptpayQr));
