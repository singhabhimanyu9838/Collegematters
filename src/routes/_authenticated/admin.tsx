import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

// Admin area: signed in (parent gate) and holding the admin role. The database enforces
// the same rule on every read and write, so this check only decides what to show.
export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { isAdmin: data === true };
  },
  head: () => ({
    meta: [{ title: "Admin | College Matters" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

const tabClass =
  "border-b-2 border-transparent px-1 py-4 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:border-foreground data-[status=active]:text-foreground";

function AdminLayout() {
  const { isAdmin, userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/admin/login", replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 pt-4 md:px-8">
          <div className="min-w-0">
            <p className="font-display text-2xl uppercase leading-none tracking-wide">
              College Matters
            </p>
            <p className="eyebrow mt-1 text-muted-foreground">Admin</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-[220px] truncate text-sm text-muted-foreground sm:inline">
              {userEmail}
            </span>
            <Button variant="outline" size="sm" asChild>
              <Link to="/">View website</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
          {isAdmin && (
            <nav aria-label="Admin" className="flex w-full gap-8">
              <Link to="/admin" activeOptions={{ exact: true }} className={tabClass}>
                Applications
              </Link>
              <Link to="/admin/content" className={tabClass}>
                Website content
              </Link>
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-8 md:py-10">
        {isAdmin ? (
          <Outlet />
        ) : (
          <div className="mx-auto max-w-md py-20 text-center">
            <h1 className="font-display text-4xl">No admin access</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              This account isn&rsquo;t approved to manage College Matters. Sign out and use an
              approved admin email.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
