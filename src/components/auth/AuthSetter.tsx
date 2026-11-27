"use client"

import { useEffect } from "react";
import { auth } from "@/lib/firebase/config";
import { onIdTokenChanged } from "firebase/auth";
import Cookies from "js-cookie";
import { clearSession, createSession } from "@/actions/session";

export function AuthSetter({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Runs on sign-in, sign-out and every token refresh.
    return onIdTokenChanged(auth, async (user) => {
      if (user) {
        // The server session is what protects data; "userId" only drives UI state.
        const isNew = await createSession(await user.getIdToken());
        Cookies.set("userId", user.uid, { expires: 5 });

        // The page was rendered without a session, so its data is empty: load it once more.
        if (isNew && !sessionStorage.getItem("session-reload")) {
          sessionStorage.setItem("session-reload", "1");
          window.location.reload();
        } else if (!isNew) {
          sessionStorage.removeItem("session-reload");
        }
      } else {
        await clearSession();
        Cookies.remove("userId");
      }
    });
  }, []);

  return <>{children}</>;
}
