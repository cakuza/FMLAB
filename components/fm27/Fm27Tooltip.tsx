"use client";

import React, { useEffect, useRef, useState } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { HelpCircle } from "lucide-react";

export function Fm27InfoTip({
  content,
  label = "More info"
}: {
  content: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const pinnedRef = useRef(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocPointer = (e: MouseEvent) => {
      if (btnRef.current && btnRef.current.contains(e.target as Node)) return;
      pinnedRef.current = false;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        pinnedRef.current = false;
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <Tooltip.Root
      delayDuration={120}
      open={open}
      onOpenChange={(next) => {
        if (!next && pinnedRef.current) return;
        setOpen(next);
      }}
    >
      <Tooltip.Trigger asChild>
        <button
          ref={btnRef}
          type="button"
          className="iw-info-tip-btn"
          aria-label={label}
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            if (pinnedRef.current && open) {
              pinnedRef.current = false;
              setOpen(false);
            } else {
              pinnedRef.current = true;
              setOpen(true);
            }
          }}
        >
          <HelpCircle size={12} strokeWidth={2} />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="iw-radix-tooltip" sideOffset={6} collisionPadding={12}>
          {content}
          <Tooltip.Arrow className="iw-radix-tooltip-arrow" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
