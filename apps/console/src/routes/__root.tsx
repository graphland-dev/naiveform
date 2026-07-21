import {
  Outlet,
  createRootRouteWithContext,
  Link,
  useLocation,
  Navigate,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { LogOutIcon, SettingsIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { auth } from "@/lib/auth";
import type {
  AuthSessionData,
  CurrentOrganization,
} from "@/lib/organizations";

export interface IRouteContext {
  session: AuthSessionData | null;
  currentOrganization: CurrentOrganization;
  currentMemberRole: string | null;
}

export const Route = createRootRouteWithContext<IRouteContext>()({
  component: RootComponent,
});

const AUTH_ROUTES = ["/access"];

const mainNav = [
  { to: "/", label: "Dashboard" },
  { to: "/templates", label: "Templates" },
] as const;

function RootComponent() {
  const { session } = Route.useRouteContext();
  const { pathname } = useLocation();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
  const isSignedIn = Boolean(session?.user);

  if (!isSignedIn) {
    if (isAuthRoute) {
      return (
        <>
          <Outlet />
          {!import.meta.env.PROD && (
            <TanStackRouterDevtools position="bottom-right" />
          )}
        </>
      );
    }
    return <Navigate to="/access" search={{ redirect: pathname }} />;
  }

  if (isAuthRoute) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border px-4 py-3 flex items-center justify-between">
        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="font-semibold text-lg text-foreground hover:opacity-80"
          >
            Naive Form
          </Link>
          <div className="flex gap-1">
            {mainNav.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                activeProps={{ className: "font-medium text-foreground" }}
                inactiveProps={{
                  className: "text-muted-foreground hover:text-foreground",
                }}
                className="px-3 py-1.5 rounded-md text-sm"
              >
                {label}
              </Link>
            ))}
          </div>
        </nav>
        <UserMenu />
      </header>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
      {!import.meta.env.PROD && (
        <TanStackRouterDevtools position="bottom-right" />
      )}
    </div>
  );
}

function UserMenu() {
  const { session } = Route.useRouteContext();
  const user = session?.user;
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part: string) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          aria-label="Account menu"
        >
          <Avatar size="sm">
            <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? ""} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{user?.name}</span>
            <span className="text-xs text-muted-foreground">{user?.email}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/account">
            <SettingsIcon className="size-4" />
            Account
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={async () => {
            await auth.signOut();
            window.location.href = "/access";
          }}
        >
          <LogOutIcon className="size-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
