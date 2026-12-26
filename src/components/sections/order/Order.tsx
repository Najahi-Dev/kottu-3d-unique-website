"use client";

import { useEffect, useRef, useState } from "react";
import { checkout, copy } from "@/config/site";
import { useCheckoutStore } from "@/store/useCheckoutStore";
import { GiantWord } from "../GiantWord";
import { SectionShell } from "../SectionShell";
import { sceneBlock } from "../useSceneSpace";
import { OrderForm } from "./OrderForm";
import { OrderSlip } from "./OrderSlip";
import { PackingPanel } from "./PackingPanel";

export function Order() {
  const phase = useCheckoutStore((state) => state.phase);
  const order = useCheckoutStore((state) => state.order);
  const isEditing = phase === "editing";
  const [isFormGone, setIsFormGone] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const billHeading = useRef<HTMLHeadingElement>(null);
  const wasEditing = useRef(true);

  // The section changes height, so bring its top back into view.
  useEffect(() => {
    if (wasEditing.current === isEditing) return;
    wasEditing.current = isEditing;
    content.current?.scrollIntoView({ block: "start" });
    if (isEditing) billHeading.current?.focus({ preventScroll: true });
  }, [isEditing]);

  if (isEditing && isFormGone) setIsFormGone(false);

  return (
    <SectionShell id="order" layoutKey={phase}>
      <GiantWord
        as="h2"
        id="order-title"
        word={phase === "packed" ? copy.order.packedWord : copy.order.word}
        className={`[--word-height:13svh] md:[--word-height:20svh] min-[56rem]:pr-[30rem] min-[56rem]:[--word-height:30svh] min-[56rem]:[--word-span:calc(100vw-34rem)] ${isEditing ? "xl:pr-[54rem] xl:[--word-span:calc(100vw-58rem)]" : ""}`}
      />
      <div
        ref={content}
        className="section-ui items-center justify-end gap-4 max-md:pb-3 min-[56rem]:items-end min-[56rem]:justify-center xl:flex-row-reverse xl:items-center xl:justify-start"
      >
        {isEditing && (
          <div className="order-first-view flex w-full max-w-md flex-col justify-end">
            <div {...sceneBlock} className="flex flex-col gap-3">
              <p className="text-lg font-bold leading-snug md:text-xl">{copy.order.line}</p>
              <OrderSlip headingRef={billHeading} />
            </div>
          </div>
        )}
        {order && !isEditing && <PackingPanel order={order} />}
        {!isFormGone && (
          <div
            {...(isEditing && sceneBlock)}
            inert={!isEditing}
            className={`flex w-full max-w-md xl:max-w-88 ${isEditing ? "" : "form-leaves"}`}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget && !isEditing) setIsFormGone(true);
            }}
          >
            <OrderForm />
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {phase === "packed" && order && `${checkout.packed}. ${checkout.orderNumber} ${order.number}.`}
      </p>
    </SectionShell>
  );
}
