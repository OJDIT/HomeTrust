import { describe, expect, it } from "vitest";
import { leaseSchema } from "./lease-schemas";

describe("lease validation", () => {
  it("accepts a valid lease with NGN rent and an optional end date", () => {
    const parsed = leaseSchema.safeParse({
      organizationId: "f3e971db-827c-4b27-b5b1-5dd24f8ac129",
      unitId: "501aa2a5-a39b-4de2-88c9-7605e5b3428d",
      rentNaira: "350000.50",
      billingCycle: "monthly",
      startDate: "2027-01-01",
      endDate: "",
      dueDay: "1",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects unsafe or malformed amounts and invalid due days", () => {
    expect(leaseSchema.safeParse({
      organizationId: "f3e971db-827c-4b27-b5b1-5dd24f8ac129",
      unitId: "501aa2a5-a39b-4de2-88c9-7605e5b3428d",
      rentNaira: "2.555",
      billingCycle: "weekly",
      startDate: "2027-01-01",
      endDate: "",
      dueDay: "31",
    }).success).toBe(false);
  });
});
