import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { auth } from "@/lib/firebase";

// Everything under _authenticated/ needs a signed-in user. The session lives in the
// browser, so this gate runs client-side only.
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) throw redirect({ to: "/admin/login" });
    return { userId: user.uid, userEmail: user.email ?? "" };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return <Outlet />;
}
