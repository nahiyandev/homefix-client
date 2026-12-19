"use client";

import { LogOut } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface LogoutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName?: string | null;
  onConfirmLogout: () => void;
}

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  userName,
  onConfirmLogout,
}: LogoutConfirmDialogProps) {
  const displayName = userName?.trim();

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Log out of SafeCare?"
      description={
        displayName
          ? `Log out as ${displayName}? Are you sure you want to log out of your current session?`
          : "Are you sure you want to log out of your current session?"
      }
      icon={<LogOut className="size-5" />}
      cancelLabel="Cancel"
      confirmLabel="Log Out"
      confirmVariant="destructive"
      onConfirm={onConfirmLogout}
    />
  );
}
