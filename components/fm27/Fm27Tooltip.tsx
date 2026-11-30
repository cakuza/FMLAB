"use client";

import React from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { HelpCircle } from "lucide-react";

export function Fm27InfoTip({
  content,
  label = "More info"
}: {
  content: string;
  label?: string;
}) {
  return (
    <Tooltip.Root delayDuration={120}>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          className="iw-info-tip-btn"
          aria-label={label}
          onClick={(e) => e.stopPropagation()}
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
