import type { ReactNode } from "react";
import { useDocumentTitle, cx } from "@portfolio/ui";
import { Link } from "react-router-dom";
import type { Sitter } from "@/data/sitters";

export const button = (primary = false) =>
  cx(
    "inline-flex min-h-12 w-full items-center justify-center rounded-pill border-2 border-forest px-4 text-center font-bold",
    primary ? "bg-forest text-cream" : "bg-surface text-ink",
  );

export const card = "rounded-card border border-line bg-surface p-4";

export const textLink = "inline-block py-2 text-forest underline";

/** Schermata con un solo messaggio e una via d'uscita. */
export function Message({
  title,
  children,
  to,
  action,
}: {
  title: string;
  children?: ReactNode;
  to: string;
  action: string;
}) {
  useDocumentTitle(`${title} — Trotto`);
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-3xl">{title}</h1>
      {children}
      <Link to={to} className={textLink}>
        {action}
      </Link>
    </div>
  );
}

export function Rating({ sitter }: { sitter: Sitter }) {
  if (sitter.rating === null) return <>New</>;
  return (
    <>
      <span aria-hidden="true">★ </span>
      <span className="sr-only">Rated </span>
      {sitter.rating} ({sitter.walks} walks)
    </>
  );
}
