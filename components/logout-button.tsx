"use client";

import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";

import { logoutUser } from "@/server-actions/users";
import { useUserStore } from "@/store";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

// Icon-only "Log out" button with a confirm dialog. Clears the user store on
// success; where to go afterwards is up to the caller (onLoggedOut).
export function LogoutButton({
  disabled = false,
  size = "icon",
  onLoggedOut,
}: {
  disabled?: boolean;
  size?: "icon" | "icon-sm";
  onLoggedOut?: () => void;
}) {
  const setUser = useUserStore((state) => state.setUser);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const result = await logoutUser();

      if (!result.success) {
        toast.error(result.error ?? "Logout failed. Please try again.");
        return;
      }

      setIsConfirmOpen(false);
      setUser(null);
      toast.success("Logged out successfully.");
      onLoggedOut?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Logout failed. Please try again.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size={size}
        aria-label="Log out"
        title="Log out"
        disabled={disabled || isLoggingOut}
        onClick={() => setIsConfirmOpen(true)}
      >
        <LogOut />
      </Button>

      <AlertDialog
        open={isConfirmOpen}
        onOpenChange={(open) => {
          if (!isLoggingOut) setIsConfirmOpen(open);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log out?</AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;ll need to log in again to view your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoggingOut}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} disabled={isLoggingOut}>
              {isLoggingOut && <Loader2 className="animate-spin" />}
              {isLoggingOut ? "Logging out…" : "Log out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
