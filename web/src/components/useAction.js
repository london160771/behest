import { useState } from 'react';

export function useAction(onDone) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  async function run(fn) {
    setBusy(true);
    setError(null);
    try {
      const value = await fn();
      setResult(value);
      onDone?.(value);
      return value;
    } catch (e) {
      setError(e);
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, result, run };
}
