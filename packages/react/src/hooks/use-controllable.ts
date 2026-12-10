import { useCallback, useRef, useState } from "react";

/** Controlled (`value`) or uncontrolled (`defaultValue`) state. */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (v: T) => void,
): [T, (v: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const onChangeRef = useRef(onChange);

  onChangeRef.current = onChange;
  const controlled = value !== undefined;

  const set = useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [controlled],
  );

  return [controlled ? value : internal, set];
}
