import { Link, Outlet, useLocation } from "react-router-dom";

/** Il lato (owner o sitter) viene dall'indirizzo: un link condiviso apre il lato giusto. */
export function AppShell() {
  const { pathname } = useLocation();
  const role = pathname === "/sitter" || pathname.startsWith("/sitter/") ? "sitter" : "owner";

  return (
    <div className="min-h-dvh md:flex md:items-center md:justify-center md:bg-tile md:p-8">
      <div
        data-role={role}
        className="relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-cream md:h-[880px] md:max-h-[calc(100dvh-4rem)] md:rounded-[44px] md:border md:border-line md:shadow-soft"
      >
        <header className="mx-5 flex items-center justify-between gap-2 border-b-4 border-forest pt-5 pb-2">
          <p className="text-lg text-forest italic">
            Viewing as <b>{role}</b>
          </p>
          <Link to={role === "owner" ? "/sitter" : "/"} className="py-2 text-[13px] underline">
            Demo · switch side
          </Link>
        </header>
        <main className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
