import { Link } from "@tanstack/react-router";
import { VellumMark } from "@/components/mark";
import { InstallButton } from "@/components/install-button";

export function SiteHeader({ kicker }: { kicker?: string }) {
  return (
    <header className="relative mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
      <Link to="/" className="flex items-center gap-2.5 text-fg">
        <VellumMark className="size-8 text-fg" />
        <span className="font-serif text-xl tracking-tight">Vellum</span>
      </Link>
      <nav className="flex items-center gap-1 sm:gap-2">
        {kicker ? (
          <p className="mr-2 hidden text-sm text-fg-muted lg:block">{kicker}</p>
        ) : null}
        <InstallButton />
        <Link
          to="/support"
          className="rounded-md px-3 py-2 text-sm font-medium text-fg-muted transition-colors duration-150 hover:bg-bg-subtle hover:text-fg"
        >
          Support
        </Link>
      </nav>
    </header>
  );
}
