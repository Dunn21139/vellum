import { createFileRoute, Link } from "@tanstack/react-router";
import { Coffee, HeartHandshake, Smartphone } from "lucide-react";
import { InstallButton } from "@/components/install-button";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { hasTipJar, SUPPORT_LABEL, SUPPORT_URL } from "@/lib/support";

export const Route = createFileRoute("/support")({ component: SupportPage });

function SupportPage() {
  const tipped = hasTipJar();

  return (
    <main className="min-h-dvh">
      <SiteHeader />
      <section className="mx-auto w-full max-w-2xl px-5 pb-20 pt-8 sm:px-8 sm:pt-14">
        <p className="text-sm font-medium tracking-[0.18em] text-accent uppercase">Keep it running</p>
        <h1 className="mt-4 font-serif text-4xl leading-[1.1] tracking-[-0.03em] sm:text-5xl">
          Free to read. Optional to support.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-fg-muted">
          Vellum is a home-screen reader, not an App Store product. There is no
          subscription and no paywall on the articles. Tips are how the person
          hosting this copy covers AI briefings.
        </p>

        <div className="mt-10 grid gap-3">
          <article className="rounded-2xl bg-bg-elevated p-6 shadow-[var(--shadow-border)]">
            <Smartphone className="size-5 text-accent" />
            <h2 className="mt-4 font-serif text-xl tracking-tight">Add it to your phone</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              Safari or Chrome → Add to Home Screen. It gets an icon and opens full-screen.
              Works on iPhone and Android. No store listing, no Grok login.
            </p>
            <div className="mt-5">
              <InstallButton variant="hero" />
            </div>
          </article>

          <article className="rounded-2xl bg-bg-elevated p-6 shadow-[var(--shadow-border)]">
            <Coffee className="size-5 text-accent" />
            <h2 className="mt-4 font-serif text-xl tracking-tight">Leave a tip</h2>
            <p className="mt-2 text-sm leading-relaxed text-fg-muted">
              One-off, whenever you like. It is not required to install or read.
            </p>
            {tipped ? (
              <Button className="mt-5" asChild>
                <a href={SUPPORT_URL} target="_blank" rel="noreferrer">
                  <HeartHandshake className="size-4" />
                  {SUPPORT_LABEL}
                </a>
              </Button>
            ) : (
              <p className="mt-4 rounded-xl bg-bg-subtle px-4 py-3 text-sm leading-relaxed text-fg-muted">
                No tip jar is connected on this copy yet. The host can paste a Ko-fi,
                PayPal.me, GitHub Sponsors, or Stripe Payment Link into{" "}
                <code className="font-mono text-xs">src/lib/support.ts</code>.
              </p>
            )}
          </article>
        </div>

        <p className="mt-10 text-sm leading-relaxed text-fg-subtle">
          <Link to="/" className="underline underline-offset-2">
            Back to the reader
          </Link>
          . Vellum does not sell article access and does not log into publisher
          subscriptions.
        </p>
      </section>
    </main>
  );
}
