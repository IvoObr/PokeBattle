export const logger = {
  info(message: string, ...metadata: unknown[]): void {
    console.info(message, ...metadata);
  },

  error(message: string, ...metadata: unknown[]): void {
    console.error(message, ...metadata);
  }
};
