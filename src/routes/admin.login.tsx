import { useEffect, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { requestAdminAccount } from "@/lib/applications.functions";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Admin sign in | College Matters" },
      { name: "description", content: "Sign in to the College Matters admin dashboard." },
      { property: "og:title", content: "Admin sign in | College Matters" },
      { property: "og:description", content: "Sign in to the College Matters admin dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "setup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  // Already signed in (or just back from the confirmation email): go to the dashboard.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const signIn = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
    },
    onSuccess: () => navigate({ to: "/admin", replace: true }),
    onError: () => setMessage({ kind: "error", text: "That email and password didn't match." }),
  });

  const requestAccount = useServerFn(requestAdminAccount);
  const setup = useMutation({
    mutationFn: () => requestAccount({ data: { email: email.trim(), password } }),
    onSuccess: () => {
      setMode("signin");
      setPassword("");
      setMessage({
        kind: "info",
        text: "If this email is approved for admin access, a confirmation link is on its way. Open it, then sign in here.",
      });
    },
    onError: () =>
      setMessage({
        kind: "error",
        text: "Enter a valid email and a password of at least 8 characters.",
      }),
  });

  const pending = signIn.isPending || setup.isPending;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setMessage(null);
    if (mode === "signin") signIn.mutate();
    else setup.mutate();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-foreground antialiased">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display text-3xl uppercase leading-none tracking-wide">
          College Matters
        </Link>
        <p className="eyebrow mt-3 text-muted-foreground">Admin dashboard</p>

        <h1 className="mt-12 font-display text-4xl">
          {mode === "signin" ? "Sign in" : "Set up your admin account"}
        </h1>
        {mode === "setup" && (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Only email addresses approved for this website can create an account.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="auth-email">Email</Label>
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              maxLength={255}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={mode === "setup" ? 8 : undefined}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11"
            />
          </div>

          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={
                message.kind === "error" ? "text-sm text-destructive" : "text-sm text-foreground/80"
              }
            >
              {message.text}
            </p>
          )}

          <Button type="submit" disabled={pending} className="h-11 w-full">
            {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
            {mode === "signin" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "setup" : "signin");
            setMessage(null);
          }}
          className="mt-6 cursor-pointer text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {mode === "signin" ? "First time here? Set up your admin account" : "Back to sign in"}
        </button>
      </div>
    </div>
  );
}
