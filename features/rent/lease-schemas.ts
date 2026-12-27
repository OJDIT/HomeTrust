import { z } from "zod";

export const leaseSchema = z.object({
  organizationId: z.string().uuid(),
  unitId: z.string().uuid(),
  rentNaira: z.string().regex(/^\d{1,12}(?:\.\d{1,2})?$/, "Enter a valid NGN amount."),
  billingCycle: z.enum(["monthly", "quarterly", "biannual", "annual"]),
  startDate: z.string().date(),
  endDate: z.union([z.string().date(), z.literal("")]),
  dueDay: z.coerce.number().int().min(1).max(28),
});

export type LeaseInput = z.infer<typeof leaseSchema>;
