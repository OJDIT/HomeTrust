import { describe, expect, it } from "vitest";
import { organizationSchema, propertySchema } from "./schemas";

describe("rent workspace input validation", () => {
  it("accepts a valid organization and property", () => {
    expect(organizationSchema.safeParse({ name: "Cedar Homes", kind: "landlord" }).success).toBe(true);
    expect(propertySchema.safeParse({ organizationId: "f3e971db-827c-4b27-b5b1-5dd24f8ac129", name: "Palm Court", address: "12 Palm Street", state: "Lagos", city: "Ikeja", lga: "Ikeja", units: "4" }).success).toBe(true);
  });

  it("rejects invalid IDs, blank addresses, and unreasonable unit counts", () => {
    expect(propertySchema.safeParse({ organizationId: "bad", name: "x", address: "x", state: "Lagos", city: "Ikeja", lga: "Ikeja", units: "1001" }).success).toBe(false);
  });
});
