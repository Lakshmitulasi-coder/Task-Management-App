import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook that synchronizes React state with browser localStorage.
 * Safely handles unavailable storage, corrupted JSON, quota errors,
 * and cross-tab synchronization.
 */
export function useLocalStorage(key, initialValue, parser) {
  const [state, setState] = useState(() => {
    const fallback =
      typeof initialValue === 'function' ? initialValue() : initialValue;

    if (typeof window === 'undefined' || !window.localStorage) {
      return { value: fallback, error: null };
    }

    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        return { value: fallback, error: null };
      }
      const parsed = JSON.parse(raw);
      return {
        value: typeof parser === 'function' ? parser(parsed) : parsed,
        error: null,
      };
    } catch {
      return {
        value: fallback,
        error: `Could not read saved data for "${key}". Using defaults.`,
      };
    }
  });

  const setValue = useCallback((nextValueOrUpdater) => {
    setState((prev) => ({
      ...prev,
      value:
        typeof nextValueOrUpdater === 'function'
          ? nextValueOrUpdater(prev.value)
          : nextValueOrUpdater,
    }));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.setItem(key, JSON.stringify(state.value));
      setState((prev) =>
        prev.error && prev.error.startsWith('Could not save')
          ? { ...prev, error: null }
          : prev
      );
    } catch {
      setState((prev) => ({
        ...prev,
        error:
          'Could not save changes to localStorage. Storage may be full or restricted.',
      }));
    }
  }, [key, state.value]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleStorageChange = (event) => {
      if (event.key !== key) return;
      if (event.newValue === null) {
        const fallback =
          typeof initialValue === 'function' ? initialValue() : initialValue;
        setState({ value: fallback, error: null });
        return;
      }
      try {
        const parsed = JSON.parse(event.newValue);
        setState({
          value: typeof parser === 'function' ? parser(parsed) : parsed,
          error: null,
        });
      } catch {
        setState((prev) => ({
          ...prev,
          error: `Received invalid update for "${key}" from another tab.`,
        }));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return [state.value, setValue, { error: state.error, clearError }];
}
