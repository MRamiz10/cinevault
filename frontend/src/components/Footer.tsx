export function Footer() {
  return (
    <footer
      className="mt-auto border-t px-6 py-8 text-sm"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-secondary)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-display font-semibold" style={{ color: "var(--text-primary)" }}>
          CineVault
        </span>
        <p className="m-0">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>
    </footer>
  );
}
