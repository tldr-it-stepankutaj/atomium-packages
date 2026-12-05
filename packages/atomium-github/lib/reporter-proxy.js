// Atomium does not collect usage statistics. The package still reports through
// these helpers, which intentionally do nothing.
export const reporterProxy = {
  addEvent() {},
  addTiming() {},
  incrementCounter() {},
};

export function incrementCounter(counterName) {}

export function addTiming(eventType, durationInMilliseconds, metadata = {}) {}

export function addEvent(eventType, event) {}
