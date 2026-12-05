import { User } from "lucide-react";
import type { CastMember } from "../lib/api";

interface CastGridProps {
  cast: CastMember[];
}

export function CastGrid({ cast }: CastGridProps) {
  if (cast.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h3>Top Cast</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {cast.map((member) => (
          <div key={member.id} className="space-y-1.5">
            <div
              className="aspect-square w-full overflow-hidden rounded-lg border"
              style={{
                borderColor: "var(--color-rule)",
                backgroundColor: "var(--color-paper)",
              }}
            >
              {member.profile_url ? (
                <img
                  src={member.profile_url}
                  alt={member.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{ color: "var(--color-muted)" }}
                >
                  <User className="h-6 w-6" aria-hidden="true" />
                </div>
              )}
            </div>
            <p className="truncate text-sm font-medium" style={{ color: "var(--color-ink)" }}>
              {member.name}
            </p>
            {member.character && (
              <p className="truncate text-xs" style={{ color: "var(--color-muted)" }}>
                {member.character}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
