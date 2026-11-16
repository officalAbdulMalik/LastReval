import { z } from "zod";

import { PLAN_IDS } from "@/features/billing/plans";

export const planIdSchema = z.enum(PLAN_IDS);

export const checkoutInputSchema = z.object({
  idToken: z.string().min(1),
  plan: planIdSchema,
});

export const portalInputSchema = z.object({ idToken: z.string().min(1) });

export const checkoutSessionIdSchema = z.string().regex(/^cs_[A-Za-z0-9_]+$/);
