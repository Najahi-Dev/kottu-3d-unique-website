import { describe, expect, it } from "vitest";
import { checkout } from "@/config/site";
import { isMobileNumber, orderFormSchema, type OrderFormValues } from "./orderForm";
import { createPackingPlan } from "./packingPlan";
import { createOrderNumber, pickParcels } from "./parcels";

const { errors } = checkout;
const valid: OrderFormValues = { method: "delivery", name: "Test Person", phone: "0771234567", address: "12 Example Road" };

function messages(values: OrderFormValues): Record<string, string> {
  const result = orderFormSchema.safeParse(values);
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join("."), issue.message]));
}

describe("isMobileNumber", () => {
  it.each(["0771234567", "+94771234567", "077 123 4567", "077-123-4567", "+94 77 123 4567"])("accepts %s", (value) => {
    expect(isMobileNumber(value)).toBe(true);
  });

  it.each(["", "077123456", "07712345678", "0112345678", "94771234567", "+940771234567", "771234567", "07712x4567"])(
    "rejects %j",
    (value) => {
      expect(isMobileNumber(value)).toBe(false);
    },
  );
});

describe("orderFormSchema", () => {
  it("accepts a full delivery order", () => {
    expect(messages(valid)).toEqual({});
  });

  it("reports every wrong field at once", () => {
    expect(messages({ method: "delivery", name: " ", phone: "123", address: "" })).toEqual({
      name: errors.name,
      phone: errors.phone,
      address: errors.address,
    });
  });

  it("does not ask for an address for pick up", () => {
    expect(messages({ ...valid, method: "pickup", address: "" })).toEqual({});
  });
});

describe("pickParcels", () => {
  it("shows one parcel per kottu for a small order", () => {
    expect(pickParcels([{ id: "chicken", quantity: 2 }])).toEqual({ shown: ["chicken", "chicken"], hiddenCount: 0 });
  });

  it("gives every line a parcel first and counts the rest", () => {
    const lines = [
      { id: "chicken", quantity: 4 },
      { id: "cheese", quantity: 1 },
      { id: "egg", quantity: 1 },
    ] as const;
    expect(pickParcels(lines)).toEqual({ shown: ["chicken", "cheese", "egg", "chicken"], hiddenCount: 2 });
  });

  it("handles an empty order", () => {
    expect(pickParcels([])).toEqual({ shown: [], hiddenCount: 0 });
  });
});

describe("createPackingPlan", () => {
  it.each([1, 2, 3, 4])("takes about 6 seconds for %i parcels, in the right order", (count) => {
    const plan = createPackingPlan(count);
    expect(plan.end).toBeCloseTo(6, 1);
    plan.parcels.forEach(({ paper, drop, fold, leap, inBag }) => {
      expect([paper, drop, fold, leap, inBag]).toEqual([paper, drop, fold, leap, inBag].toSorted((a, b) => a - b));
      expect(inBag).toBeLessThan(plan.closeBag);
    });
    expect(plan.closeBag).toBeLessThan(plan.stamp);
  });
});

describe("createOrderNumber", () => {
  it("always has four digits", () => {
    expect(createOrderNumber(() => 0)).toBe("1000");
    expect(createOrderNumber(() => 0.99999)).toBe("9999");
  });
});
