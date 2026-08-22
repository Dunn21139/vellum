import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstallSheet } from "@/components/install-sheet";
import { isStandaloneDisplay } from "@/lib/pwa";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallButton({ variant = "header" }: { variant?: "header" | "hero" }) {
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setInstalled(isStandaloneDisplay());
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  const onClick = async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setDeferred(null);
      return;
    }
    setOpen(true);
  };

  return (
    <>
      <Button
        variant={variant === "hero" ? "default" : "secondary"}
        size={variant === "hero" ? "lg" : "sm"}
        onClick={() => void onClick()}
      >
        <Download className={variant === "hero" ? "size-4" : "size-3.5"} />
        {variant === "hero" ? "Add to Home Screen" : "Install"}
      </Button>
      <InstallSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
