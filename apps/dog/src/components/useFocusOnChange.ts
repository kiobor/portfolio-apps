import { useEffect, useRef } from "react";

/**
 * Quando la schermata cambia senza cambiare indirizzo, il pulsante che aveva il focus può sparire:
 * in quel caso lo riportiamo sul titolo.
 */
export function useFocusOnChange(value: unknown) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    if (document.activeElement === document.body) heading.current?.focus();
  }, [value]);
  return heading;
}
