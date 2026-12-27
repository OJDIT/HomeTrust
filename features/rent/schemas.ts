import { z } from "zod";

export const organizationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  kind: z.enum(["landlord", "agency"]),
});

export const propertySchema = z.object({
  organizationId: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  address: z.string().trim().min(5).max(240),
  state: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(100),
  lga: z.string().trim().min(2).max(100),
  units: z.coerce.number().int().min(1).max(1000),
});

export type OrganizationInput = z.infer<typeof organizationSchema>;
export type PropertyInput = z.infer<typeof propertySchema>;
