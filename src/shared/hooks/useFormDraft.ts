import { useState, type SetStateAction } from "react";

// Los valores iniciales pueden completarse al llegar los datos del servidor.
export function useFormDraft<T extends object>(initial: T) {
  const [draft, setDraft] = useState<T | null>(null);
  const form = draft ?? initial;
  function setForm(next: SetStateAction<T>) {
    setDraft((previous) => (typeof next === "function" ? next(previous ?? initial) : next));
  }
  return {
    form,
    setForm,
    dirty: draft !== null && JSON.stringify(form) !== JSON.stringify(initial),
    reset: () => setDraft(null),
  };
}
