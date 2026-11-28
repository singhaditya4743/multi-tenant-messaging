// Allow extra time for Neon to acquire a pooled connection or wake an idle compute.
export const databaseTransactionOptions = {
  maxWait: 10_000,
  timeout: 15_000,
};
