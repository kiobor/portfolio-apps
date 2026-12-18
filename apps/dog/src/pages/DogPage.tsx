import { useRef, useState, type FormEvent } from "react";
import { useDocumentTitle } from "@portfolio/ui";
import { button } from "@/components/ui";
import type { Size } from "@/data/sitters";
import { useStore, type Dog } from "@/features/store";

const SIZES: [Size, string][] = [
  ["small", "Small"],
  ["medium", "Medium"],
  ["large", "Large"],
];
const FLAGS = [
  ["pulls", "Pulls on lead"],
  ["reacts", "Reacts to dogs"],
  ["medicine", "Takes medicine"],
] as const;
const FIELDS = [
  ["notes", "Notes for the sitter"],
  ["entry", "How to get in"],
  ["vet", "Vet (name and phone)"],
] as const;

const input = "h-11 w-full rounded-tile border border-line bg-surface px-3 text-[15px] text-ink";
const choice =
  "flex min-h-11 items-center gap-2 rounded-pill border border-line bg-surface px-4 text-sm has-checked:border-forest has-checked:bg-forest-soft";

export function DogPage() {
  useDocumentTitle("My dog — Trotto");
  const { dog, saveDog, reset } = useStore();
  const [draft, setDraft] = useState<Dog>(dog);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);
  const change = (patch: Partial<Dog>) => {
    setDraft({ ...draft, ...patch });
    setMessage("");
  };

  function save(e: FormEvent) {
    e.preventDefault();
    const name = draft.name.trim();
    setError(!name);
    if (!name) return nameRef.current?.focus();
    saveDog({ ...draft, name });
    setMessage("Saved.");
  }

  function resetDemo() {
    reset();
    setDraft(useStore.getState().dog);
    setError(false);
    setMessage("Demo data reset.");
  }

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-3">
      <h1 className="text-3xl">About your dog</h1>
      <label className="flex flex-col gap-1 text-[13px] text-muted">
        Name
        <input
          ref={nameRef}
          value={draft.name}
          onChange={(e) => change({ name: e.target.value })}
          aria-invalid={error}
          aria-describedby={error ? "name-error" : undefined}
          maxLength={40}
          className={input}
        />
      </label>
      {error && (
        <p id="name-error" role="alert" className="text-sm font-semibold">
          Give your dog a name.
        </p>
      )}
      <fieldset>
        <legend className="mb-1 font-display text-lg italic">Size</legend>
        <div className="flex flex-wrap gap-2">
          {SIZES.map(([size, label]) => (
            <label key={size} className={choice}>
              <input type="radio" name="size" checked={draft.size === size} onChange={() => change({ size })} className="accent-forest" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1 font-display text-lg italic">Good to know</legend>
        <div className="flex flex-wrap gap-2">
          {FLAGS.map(([key, label]) => (
            <label key={key} className={choice}>
              <input type="checkbox" checked={draft[key]} onChange={(e) => change({ [key]: e.target.checked })} className="accent-forest" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      {FIELDS.map(([key, label]) => (
        <label key={key} className="flex flex-col gap-1 text-[13px] text-muted">
          {label}
          <input value={draft[key]} onChange={(e) => change({ [key]: e.target.value })} maxLength={120} className={input} />
        </label>
      ))}
      <p className="text-[13px] text-muted">
        Entry details are shown to a sitter only after they accept. Demo: do not type real addresses, everything stays in
        this browser.
      </p>
      <p role="status" className="text-sm font-semibold">
        {message}
      </p>
      <button type="submit" className={button(true)}>
        Save
      </button>
      <button type="button" onClick={resetDemo} className={button()}>
        Reset demo data
      </button>
    </form>
  );
}
