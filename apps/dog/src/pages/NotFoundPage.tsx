import { useDocumentTitle } from "@portfolio/ui";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  useDocumentTitle("Page not found — Trotto");
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-3xl">Page not found</h1>
      <Link to="/" className="py-2 text-forest underline">
        Back to home
      </Link>
    </div>
  );
}
