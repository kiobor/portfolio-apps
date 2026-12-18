import { useEffect, useRef } from "react";
import { HomeIcon, OrdersIcon, TabBar, UserIcon, type TabItem } from "@portfolio/ui";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

const tabs: (TabItem & { path: string })[] = [
  { id: "home", label: "Home", path: "/", icon: <HomeIcon size={24} /> },
  { id: "walks", label: "Walks", path: "/walks", icon: <OrdersIcon size={24} /> },
  { id: "dog", label: "My dog", path: "/dog", icon: <UserIcon size={24} /> },
];

/** Ricerca, profilo del sitter e riepilogo appartengono alla tab Walks. */
const activeTab = (pathname: string) =>
  pathname === "/" ? "home" : pathname === "/dog" ? "dog" : "walks";

export function AppShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement>(null);
  const previous = useRef(pathname);
  // Il lato (owner o sitter) viene dall'indirizzo: un link condiviso apre il lato giusto.
  const role = pathname === "/sitter" || pathname.startsWith("/sitter/") ? "sitter" : "owner";

  // Cambiando schermata il focus va al nuovo titolo, così chi usa tastiera o screen reader riparte da lì.
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const heading = mainRef.current?.querySelector("h1");
    if (!heading) return;
    heading.tabIndex = -1;
    // La nuova schermata parte dall'alto, senza ereditare lo scorrimento della precedente.
    mainRef.current!.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }, [pathname]);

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
        <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <Outlet />
        </main>
        {role === "owner" && (
          <TabBar
            items={tabs}
            activeId={activeTab(pathname)}
            onChange={(id) => navigate(tabs.find((t) => t.id === id)?.path ?? "/")}
          />
        )}
      </div>
    </div>
  );
}
