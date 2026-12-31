"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth, roleHomePath } from "@/components/AuthContext";

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(roleHomePath(user.role));
    } else {
      router.replace("/login");
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
        <span>Loading PlaceTrack...</span>
      </div>
    </div>
  );
}
