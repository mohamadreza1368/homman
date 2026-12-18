import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/**
 * Wraps `React.lazy` with a single automatic retry to recover from transient
 * network blips or chunk fetch interruptions on mobile connections.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retryDelayMs = 250,
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await factory();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      return await factory();
    }
  });
}
