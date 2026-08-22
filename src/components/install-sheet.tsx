import { Share, SquarePlus, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isAndroidDevice, isIosDevice } from "@/lib/pwa";

export function InstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  const ios = isIosDevice();
  const android = isAndroidDevice();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <button
        type="button"
        className="absolute inset-0 bg-[color-mix(in_oklab,var(--color-fg)_35%,transparent)]"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative m-3 w-full max-w-md rounded-2xl bg-bg-elevated p-6 shadow-[var(--shadow-border-hover)] sm:m-0">
        <p className="text-sm font-medium tracking-[0.16em] text-accent uppercase">Home screen</p>
        <h2 id="install-title" className="mt-2 font-serif text-2xl tracking-tight">
          Install Vellum
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          Opens like an app — icon on your phone, no Grok account, no App Store.
        </p>

        <ol className="mt-5 space-y-3 text-sm leading-relaxed">
          {ios ? (
            <>
              <li className="flex gap-3">
                <Share className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>Tap the <strong>Share</strong> button in Safari.</span>
              </li>
              <li className="flex gap-3">
                <SquarePlus className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>Scroll and tap <strong>Add to Home Screen</strong>.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 size-4 shrink-0 text-center text-xs font-semibold text-accent">3</span>
                <span>Tap <strong>Add</strong>. Vellum appears next to your other apps.</span>
              </li>
            </>
          ) : android ? (
            <>
              <li className="flex gap-3">
                <MoreVertical className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>Open the Chrome menu (three dots).</span>
              </li>
              <li className="flex gap-3">
                <SquarePlus className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
              </li>
            </>
          ) : (
            <>
              <li className="flex gap-3">
                <SquarePlus className="mt-0.5 size-4 shrink-0 text-accent" />
                <span>In Chrome or Edge, look for the install icon in the address bar.</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 size-4 shrink-0 text-center text-xs font-semibold text-accent">2</span>
                <span>Or open this site on your phone and use Add to Home Screen.</span>
              </li>
            </>
          )}
        </ol>

        <p className="mt-5 text-xs leading-relaxed text-fg-subtle">
          Use the published site (your grok.me or custom domain) — not the in-Grok preview.
        </p>
        <Button className="mt-4 w-full" onClick={onClose}>
          Got it
        </Button>
      </div>
    </div>
  );
}
