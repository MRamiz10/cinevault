import { useState } from "react";
import { ConnectionBanner } from "./components/ConnectionBanner";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";

export default function App() {
  const [activeTab, setActiveTab] = useState<"browse" | "watchlist">("browse");

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: "var(--bg-canvas)",
        color: "var(--text-primary)",
      }}
    >
      <Header activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
        {activeTab === "browse" ? (
          <ConnectionBanner />
        ) : (
          <section
            className="rounded-xl border p-6"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <h1 className="text-xl font-bold">My Watchlist</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              Local watchlist management will be wired in Phase 3.
            </p>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
