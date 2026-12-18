import { useDocumentTitle } from "@portfolio/ui";
import { Link } from "react-router-dom";
import { Message, Rating, button, card, textLink } from "@/components/ui";
import { useRequest } from "@/features/search/useRequest";
import { distance, firstName, when } from "@/lib/format";

export function SitterPage() {
  const { sitter, startMs, available, query } = useRequest();
  useDocumentTitle(`${sitter?.name ?? "Sitter"} — Trotto`);

  if (!sitter) return <Message title="Sitter not found" to="/search" action="Find a sitter" />;
  if (!available) {
    return (
      <Message title="Not available" to={`/search?${query}`} action="Find another time or sitter">
        <p>{sitter.name} cannot take that walk.</p>
      </Message>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Link to={`/search?${query}`} className={`${textLink} self-start`}>
        Back to sitters
      </Link>
      <h1 className="text-3xl">{sitter.name}</h1>
      <p aria-hidden="true" className="grid size-20 place-items-center rounded-pill bg-tile font-display text-4xl">
        {sitter.name[0]}
      </p>
      <p className="text-sm">
        <Rating sitter={sitter} /> · {distance(sitter.metres)}
      </p>
      <p className="text-sm">{sitter.about}</p>
      <h2 className="text-lg">Reviews</h2>
      {sitter.reviews.length === 0 && <p className="text-sm">No reviews yet.</p>}
      {sitter.reviews.map((review) => (
        <figure key={review.by} className={card}>
          <blockquote className="text-sm">“{review.text}”</blockquote>
          <figcaption className="text-[13px] text-muted">{review.by}</figcaption>
        </figure>
      ))}
      <p className="text-[13px] text-muted">You can ask for a free meet-and-greet in your request.</p>
      {sitter.declines && (
        <p className="text-[13px] text-muted">
          Demo: {firstName(sitter.name)} always says no, so you can see what happens.
        </p>
      )}
      <Link to={`/request/${sitter.id}?${query}`} className={button(true)}>
        Request {when(startMs)}
      </Link>
    </div>
  );
}
