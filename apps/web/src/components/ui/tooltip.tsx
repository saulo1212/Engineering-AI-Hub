'use client';

import { Tooltip as TooltipPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';

interface TooltipProps {
  readonly content: ReactNode;
  readonly children: ReactNode;
  readonly side?: 'top' | 'right' | 'bottom' | 'left';
  /** Keeps the trigger mounted but never shows the tooltip (stable DOM, focus preserved). */
  readonly disabled?: boolean;
}

export function TooltipProvider({ children }: { readonly children: ReactNode }) {
  return <TooltipPrimitive.Provider delayDuration={200}>{children}</TooltipPrimitive.Provider>;
}

/** Wraps a focusable trigger. Disabled buttons should be wrapped in a <span tabIndex={0}>. */
export function Tooltip({ content, children, side = 'top', disabled = false }: TooltipProps) {
  return (
    <TooltipPrimitive.Root {...(disabled ? { open: false } : {})}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className="z-50 max-w-xs rounded-md border border-border bg-surface-elevated px-2.5 py-1.5 text-xs text-foreground shadow-lg"
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
