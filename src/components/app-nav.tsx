import { Link, useRouter } from "@tanstack/react-router";
import { Logo } from "./brand";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/use-session";

const tabs = [
  { to: "/kalender", label: "Kalender" },
  { to: "/folgen", label: "Folgen" },
  { to: "/tagebuch", label: "Tagebuch" },
] as const;

export function AppNav() {
  const router = useRouter();
  const { user } = useSession();

  const initials = (user?.user_metadata?.full_name ?? user?.email ?? "?")
    .toString()
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p: string) => p[0]?.toUpperCase())
    .join("");

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.navigate({ to: "/login" });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/kalender" className="flex items-center">
          <Logo size={26} />
        </Link>

        <nav className="hidden items-center gap-1 rounded-pill bg-muted p-1 md:flex">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className="rounded-pill px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-foreground text-background hover:text-background" }}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/profil"
            className="flex h-9 w-9 items-center justify-center rounded-pill bg-primary text-xs font-medium text-primary-foreground"
            aria-label="Profil"
          >
            {initials || "·"}
          </Link>
          <button
            onClick={handleSignOut}
            className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline"
          >
            Abmelden
          </button>
        </div>
      </div>
    </header>
  );
}
