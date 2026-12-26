"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FiDownload, FiX } from "react-icons/fi";

interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "ios" | "android" | "other";

function getPlatform(): Platform {
  const { userAgent, platform, maxTouchPoints } = navigator;
  if (/iPad|iPhone|iPod/i.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1)) {
    return "ios";
  }
  return /Android/i.test(userAgent) ? "android" : "other";
}

function isInstalled() {
  return window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export default function InstallPrompt() {
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [installed, setInstalled] = useState(false);
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);
  const [instructions, setInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Browser capabilities are only available after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlatform(getPlatform());
    setInstalled(isInstalled());
    const displayMode = window.matchMedia?.("(display-mode: standalone)");
    const onDisplayChange = () => setInstalled(isInstalled());
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    displayMode?.addEventListener("change", onDisplayChange);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      displayMode?.removeEventListener("change", onDisplayChange);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) {
      setInstructions((open) => !open);
      return;
    }
    const event = prompt;
    setPrompt(null);
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setInstructions(true);
    }
  }

  if (!platform || installed || dismissed || (platform === "other" && !prompt)) return null;

  return (
    <aside
      aria-labelledby="install-title"
      className="w-full max-w-2xl rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-start gap-4">
        <Image
          src="/android-chrome-192x192.png"
          alt=""
          width={48}
          height={48}
          unoptimized
          className="size-12 shrink-0 rounded-xl"
        />
        <div className="min-w-0 flex-1">
          <h2 id="install-title" className="font-display text-lg font-semibold text-ink">
            Keep Baby Due Date handy
          </h2>
          <p className="mt-1 text-sm text-muted">
            Add the calculator to your home screen for quick access, even offline after your first visit.
          </p>
          <button
            type="button"
            onClick={install}
            aria-expanded={prompt ? undefined : instructions}
            aria-controls={prompt ? undefined : "install-instructions"}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2 font-display text-sm font-semibold text-canvas transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <FiDownload aria-hidden="true" className="size-4" />
            {prompt ? "Install app" : "How to install"}
          </button>
        </div>
        <button
          type="button"
          aria-label="Dismiss install suggestion"
          onClick={() => setDismissed(true)}
          className="rounded-lg p-1.5 text-muted hover:bg-canvas focus-visible:outline-2"
        >
          <FiX aria-hidden="true" className="size-5" />
        </button>
      </div>
      {instructions && (
        <div id="install-instructions" className="mt-4 rounded-xl border border-line bg-canvas p-3 text-sm text-muted">
          {platform === "ios" ? (
            <ol className="list-decimal space-y-1 pl-5">
              <li>Open this page in Safari if you are using an in-app browser.</li>
              <li>
                Tap Share{" "}
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="inline size-4 align-text-bottom">
                  <path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9" />
                </svg>{" "}
                in the browser toolbar.
              </li>
              <li>Choose <strong className="text-ink">Add to Home Screen</strong>, then tap Add.</li>
            </ol>
          ) : (
            <p>
              Open your browser menu and choose <strong className="text-ink">Install app</strong> or
              <strong className="text-ink"> Add to Home screen</strong> if available. If you opened
              this in another app, try opening it in Chrome.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
