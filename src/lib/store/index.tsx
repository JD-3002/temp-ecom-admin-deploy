"use client";

import { useState, useEffect } from "react";

export default function useStore<T, P>(
  store: (_callback: (_state: T) => unknown) => unknown,
  callback: (_state: T) => P,
) {
  const result = store(callback) as P;
  const [state, setState] = useState<P>();

  useEffect(() => {
    setState(result);
  }, [result]);

  return state;
}
