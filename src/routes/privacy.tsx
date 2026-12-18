import { createFileRoute, Link } from "@tanstack/react-router";

import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: pageMeta(
      "Privacy Policy | College Matters",
      "How College Matters, a podcast by College Fixers, handles the details you share through the guest application form.",
    ),
  }),
  component: PrivacyPage,
});

const SECTIONS = [
  {
    title: "What we collect",
    body: "When you apply to be a guest we collect your full name, your email address, your WhatsApp number and, if you choose to share it, what you do. We also record which link brought you to the website (for example WhatsApp, Instagram or LinkedIn) and the time you applied.",
  },
  {
    title: "Why we collect it",
    body: "We use these details to email you an application confirmation, notify our team and contact you on WhatsApp about taking part in College Matters, as you agreed when you submitted the form.",
  },
  {
    title: "Who can see it",
    body: "Your details are never shown publicly on this website. Only the College Matters team can see guest applications.",
  },
  {
    title: "Videos",
    body: "Episodes on this website are played through YouTube. When you play a video, YouTube may collect information under its own privacy policy.",
  },
  {
    title: "Your choices",
    body: "You can ask us to correct or delete the details you shared at any time by replying to us on WhatsApp or using the contact details on this website.",
  },
];

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <header className="dark border-b border-border bg-background text-foreground">
        <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between px-6 md:px-10">
          <Link to="/" className="font-display text-2xl uppercase leading-none tracking-wide">
            College Matters
          </Link>
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
            Back to home
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-6 py-20 md:py-28">
        <p className="eyebrow text-muted-foreground">
          College Matters, a podcast by College Fixers
        </p>
        <h1 className="headline mt-6 text-6xl md:text-7xl">Privacy Policy</h1>
        <div className="mt-14 space-y-12">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-3xl">{section.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-foreground/80">{section.body}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
