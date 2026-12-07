import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Mail, Send, UserRound, Users } from "lucide-react";

import { Avatar } from "@/components/bits";
import { LogoMark } from "@/components/logo";
import { useOutreach } from "@/lib/outreach-store";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const nav = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/app/background", label: "Your background", icon: UserRound, exact: false },
  { to: "/app/people", label: "Find people", icon: Users, exact: false },
  { to: "/app/emails", label: "Review & send", icon: Mail, exact: false },
  { to: "/app/tracker", label: "Track outreach", icon: Send, exact: false },
] as const;

function AppLayout() {
  const { profile } = useOutreach();
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-20 flex flex-col border-b border-ink-border bg-ink text-ink-foreground lg:h-screen lg:border-b-0">
        <Link to="/" className="flex items-center gap-2.5 px-5 py-5">
          <LogoMark />
          <span className="font-semibold tracking-tight">Foundry Mail</span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-sidebar-accent hover:text-ink-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-ink-foreground"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden p-3 lg:block">
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name={profile.name} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{profile.name}</p>
              <p className="truncate text-xs text-ink-muted">{profile.email}</p>
            </div>
          </div>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-10">
        <Outlet />
      </main>
    </div>
  );
}
