export interface Logger {
  info(message: string): void;
  error(message: string, ...meta: unknown[]): void;
}

export class ConsoleLogger implements Logger {
  public info(message: string): void {
    console.info(message);
  }

  public error(message: string, ...meta: unknown[]): void {
    console.error(message, ...meta);
  }
}
