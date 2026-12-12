import { useEffect, useState } from "react";

// How long the user must stop typing before we search (ms).
export const SEARCH_DELAY = 500;

// "Debounce": returns `value`, but only after it has stopped changing for `delay` ms.
//   typing "ب" "بن" "بن ت" quickly → nothing happens
//   stop for half a second         → returns "بن ت" once → one request to the API
// Every new keystroke clears the previous timer, so only the last value survives.
export function useDebouncedValue(value, delay = SEARCH_DELAY) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
