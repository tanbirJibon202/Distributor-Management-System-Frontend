"use client";

import { Loader2, Search, X } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useDebouncedInput } from "@/hooks/use-debounced-input";
import { cn } from "@/lib/utils";

/**
 * Debounced search box. Typing stays local and instant; the parent only hears
 * about it 400ms after the user stops, so a fast typist triggers one request
 * rather than one per keystroke.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search…",
  pending,
  className,
  label = "Search",
}: {
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  pending?: boolean;
  className?: string;
  label?: string;
}) {
  const [text, setText] = useDebouncedInput(value, onChange);

  return (
    <InputGroup className={cn("h-9 w-full sm:w-72", className)}>
      <InputGroupAddon>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Search aria-hidden />}
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {text && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setText("")}>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
