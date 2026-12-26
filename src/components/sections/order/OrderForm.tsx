"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { checkout } from "@/config/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { formatPrice } from "@/lib/formatPrice";
import { orderFormSchema, type OrderFormValues, type OrderMethod } from "@/lib/order/orderForm";
import { useCheckoutStore } from "@/store/useCheckoutStore";
import { selectTotal, useOrderStore } from "@/store/useOrderStore";
import { useUiStore } from "@/store/useUiStore";
import { FormField } from "./FormField";

const methods: readonly OrderMethod[] = ["delivery", "pickup"];
const emptyForm: OrderFormValues = { method: "delivery", name: "", phone: "", address: "" };

/** What people type stays in this form. Only the choice of delivery or pick up is passed on. */
export function OrderForm() {
  const total = useOrderStore(selectTotal);
  const placeOrder = useCheckoutStore((state) => state.placeOrder);
  const hasCanvas = useUiStore((state) => state.canvasStatus === "ready");
  const reducedMotion = useReducedMotion();
  const { register, handleSubmit, control, formState } = useForm<OrderFormValues>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: emptyForm,
  });
  const method = useWatch({ control, name: "method" });
  const { errors } = formState;

  return (
    <form
      noValidate
      aria-labelledby="order-form-title"
      className="flex w-full max-w-md flex-col gap-3 rounded-md border-2 border-ink bg-wall p-4 text-ink"
      onSubmit={handleSubmit((values) => placeOrder(values.method, hasCanvas && !reducedMotion))}
    >
      <h3 id="order-form-title" className="font-display text-xl leading-none">
        {checkout.formTitle}
      </h3>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="sr-only">{checkout.methodLabel}</legend>
        {methods.map((value) => (
          <label key={value} className="method-option">
            <input type="radio" value={value} className="sr-only" {...register("method")} />
            {checkout.methods[value]}
          </label>
        ))}
      </fieldset>
      <FormField
        id="order-name"
        label={checkout.fields.name}
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        id="order-phone"
        type="tel"
        inputMode="tel"
        label={checkout.fields.phone}
        hint={checkout.phoneHint}
        autoComplete="tel"
        error={errors.phone?.message}
        {...register("phone")}
      />
      {method === "delivery" && (
        <FormField
          id="order-address"
          label={checkout.fields.address}
          autoComplete="street-address"
          error={errors.address?.message}
          {...register("address")}
        />
      )}
      <Button type="submit" className="w-full px-3 disabled:cursor-default disabled:opacity-50" disabled={total === 0}>
        {total === 0 ? checkout.placeOrder : `${checkout.placeOrder}, ${formatPrice(total)}`}
      </Button>
      <p className="text-center text-sm">{checkout.demoNote}</p>
    </form>
  );
}
