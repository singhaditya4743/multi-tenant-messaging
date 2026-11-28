export class ConcurrentStatusWriteError extends Error {
  constructor() {
    super("Message status changed during event processing.");
    this.name = "ConcurrentStatusWriteError";
  }
}
