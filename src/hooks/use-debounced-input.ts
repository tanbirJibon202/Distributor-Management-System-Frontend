"use client";

import { useEffect, useRef, useState } from "react";
import { useDebounce } from "./use-debounce";

/**
 * A text input bound to a URL value. Typing stays local and instant; the
 * value is committed `delay` ms after the user stops. When the URL changes
 * from outside (Back button, "clear filters") the input follows it.
 */
export function useDebouncedInput(external: string | undefined, onCommit: (value: string) => void, delay = 400) {
  const value = external ?? "";
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);

  // Adjusting state during render is React's recommended way to follow a prop.
  if (value !== seen) {
    setSeen(value);
    setText(value);
  }

  // Latest external value and callback, read only inside effects.
  const latest = useRef(value);
  const commit = useRef(onCommit);
  useEffect(() => {
    latest.current = value;
    commit.current = onCommit;
  });

  const debounced = useDebounce(text, delay);
  useEffect(() => {
    const next = debounced.trim();
    if (next !== latest.current) commit.current(next);
  }, [debounced]);

  return [text, setText] as const;
}
