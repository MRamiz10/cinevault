export function Footer() {
  return (
    <footer
      className="mt-auto border-t py-8 text-sm"
      style={{
        backgroundColor: "var(--color-paper-2)",
        borderColor: "var(--color-rule)",
        color: "var(--color-muted)",
      }}
    >
      <div className="container flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-display text-base" style={{ color: "var(--color-ink)" }}>
          CineVault
        </span>
        <p className="m-0">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </p>
      </div>
    </footer>
  );
}
