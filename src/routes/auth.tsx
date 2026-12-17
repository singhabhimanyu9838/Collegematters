import { createFileRoute, redirect } from "@tanstack/react-router";

// The admin sign-in used to live here; old links land on the current page.
export const Route = createFileRoute("/auth")({
  beforeLoad: () => {
    throw redirect({ to: "/admin/login", replace: true });
  },
});
