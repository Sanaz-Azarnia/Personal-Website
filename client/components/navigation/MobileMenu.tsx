// components/navigation/MobileMenu.tsx
"use client";

import { useSession } from "next-auth/react";
import { NavLinks } from "./NavLinks";
import { SignOutButton } from "./SignOutButton";
import { AuthButton } from "./AuthButton";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  isAuthenticated?: boolean;
  userRole?: "admin" | "user";
}

export function MobileMenu({ open, onClose, isAuthenticated, userRole }: MobileMenuProps) {
  const { data: session } = useSession();
  const isAuth = isAuthenticated ?? !!session;

  if (!open) return null;

  return (
    <div className="md:hidden border-t border-zinc-800 bg-zinc-950 px-6 py-4">
      <div className="flex flex-col gap-4">
        <NavLinks mobile onClick={onClose} isAuthenticated={isAuth} userRole={userRole} />

        <div className="border-t border-zinc-800 pt-4">
          {isAuth ? (
            <SignOutButton onClick={onClose} />
          ) : (
            <div className="flex flex-col gap-3">
              <AuthButton mobile onClick={onClose} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}