'use client';

import { Button, type ButtonProps } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

interface PermissionButtonProps extends ButtonProps {
  /** Why the action cannot run now (missing permission, disabled connection…); null when it can. */
  readonly unavailableReason: string | null;
}

/**
 * Button that stays visible but explains why it is unavailable. The element is the same
 * whether or not the action is available, so keyboard focus survives the change. The API
 * enforces every permission again; this only avoids offering actions that would be rejected.
 */
export function PermissionButton({ unavailableReason, onClick, ...props }: PermissionButtonProps) {
  const unavailable = unavailableReason !== null;
  return (
    <Tooltip content={unavailableReason} disabled={!unavailable}>
      <Button
        {...props}
        aria-disabled={unavailable ? 'true' : undefined}
        onClick={unavailable ? (event) => event.preventDefault() : onClick}
      />
    </Tooltip>
  );
}
