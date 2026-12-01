"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/auth-context";

export interface AuthorizedAdminInfo {
  id: string;
  email: string;
  name: string;
  role: "owner" | "admin";
  status: "active" | "disabled";
}

export function useAdminAccess() {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminInfo, setAdminInfo] = useState<AuthorizedAdminInfo | null>(null);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  const checkAdmin = useCallback(async () => {
    if (authLoading) return;
    const email = user?.email?.trim().toLowerCase();
    if (!email) {
      setIsAdmin(false);
      setAdminInfo(null);
      setLoadingAdmin(false);
      return;
    }

    try {
      const res = await fetch(`/api/admin/auth?email=${encodeURIComponent(email)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.authorized && data?.admin) {
          setIsAdmin(true);
          setAdminInfo(data.admin);
        } else if (data?.authorized) {
          setIsAdmin(true);
          setAdminInfo({
            id: "authorized_admin",
            email,
            name: user?.displayName || email,
            role: data.role || "admin",
            status: "active",
          });
        } else {
          setIsAdmin(false);
          setAdminInfo(null);
        }
      } else {
        setIsAdmin(false);
        setAdminInfo(null);
      }
    } catch {
      setIsAdmin(false);
      setAdminInfo(null);
    } finally {
      setLoadingAdmin(false);
    }
  }, [user?.email, user?.displayName, authLoading]);

  useEffect(() => {
    checkAdmin();
    window.addEventListener("focus", checkAdmin);
    return () => window.removeEventListener("focus", checkAdmin);
  }, [checkAdmin]);

  return { isAdmin, adminInfo, loadingAdmin };
}
