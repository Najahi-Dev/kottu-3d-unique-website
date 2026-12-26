import { z } from "zod";
import { checkout } from "@/config/site";

const { errors } = checkout;

/** 07XXXXXXXX or +947XXXXXXXX. */
const mobilePattern = /^(?:0|\+94)7\d{8}$/;
const minNameLength = 2;
const minAddressLength = 8;

/** People type numbers in groups, so spaces and dashes are fine. */
export function isMobileNumber(value: string): boolean {
  return mobilePattern.test(value.replace(/[\s-]/g, ""));
}

const contact = {
  name: z.string().trim().min(minNameLength, errors.name),
  phone: z.string().refine(isMobileNumber, errors.phone),
};

export const orderFormSchema = z.discriminatedUnion("method", [
  z.object({
    ...contact,
    method: z.literal("delivery"),
    address: z.string().trim().min(minAddressLength, errors.address),
  }),
  // The address stays in the form when someone switches to pick up, but it is not checked.
  z.object({ ...contact, method: z.literal("pickup"), address: z.string() }),
]);

export type OrderFormValues = z.input<typeof orderFormSchema>;
export type OrderMethod = OrderFormValues["method"];
