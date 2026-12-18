import { useDocumentTitle } from "@portfolio/ui";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Message, button, card } from "@/components/ui";
import { cancelFee, freeUntil } from "@/features/booking/booking";
import { useStore } from "@/features/store";
import { useWalks } from "@/features/walks";
import { firstName, money, when } from "@/lib/format";

export function CancelPage() {
  useDocumentTitle("Cancel this walk — Trotto");
  const { id } = useParams();
  const { walks, now } = useWalks();
  const cancel = useStore((s) => s.cancel);
  const navigate = useNavigate();
  const walk = walks.find((w) => w.id === id);

  if (!walk) return <Message title="Walk not found" to="/walks" action="See your walks" />;
  if (walk.status !== "confirmed" || now >= walk.startMs) return <Navigate to={`/walks/${walk.id}`} replace />;

  // Si addebita la cifra mostrata, anche se la scadenza passa mentre la pagina è aperta.
  const fee = cancelFee(walk, walk.status, now);
  const confirm = () => {
    cancel(walk.id, fee);
    navigate(`/walks/${walk.id}`, { replace: true });
  };

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl">Cancel this walk?</h1>
      <p>
        {when(walk.startMs)} with {walk.sitter.name}
      </p>
      <div className={card}>
        {fee === 0 ? (
          <p>Free until {when(freeUntil(walk.startMs))}. You pay nothing.</p>
        ) : (
          <>
            <h2 className="text-lg">The free period ended</h2>
            <p className="text-sm">It ended {when(freeUntil(walk.startMs))}.</p>
            <p className="text-sm">
              You pay {money(fee)}, which goes to {firstName(walk.sitter.name)}.
            </p>
          </>
        )}
      </div>
      <Link to={`/walks/${walk.id}`} className={button(true)}>
        Keep the walk
      </Link>
      <button type="button" onClick={confirm} className={button()}>
        {fee === 0 ? "Cancel the walk" : `Cancel and pay ${money(fee)}`}
      </button>
    </div>
  );
}
