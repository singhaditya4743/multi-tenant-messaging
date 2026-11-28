// Allow extra time for Neon to acquire a pooled connection or wake an idle compute.
export function databaseTransactionOptions() {
  return { maxWait: 10_000, timeout: 15_000 };
}
