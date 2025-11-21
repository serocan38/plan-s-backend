export interface RetryOptions {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  useExponentialBackoff: boolean;
  onRetry?: (attempt: number, error: Error, nextDelay: number) => void;
  isRetryable?: (error: Error) => boolean;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 30000,
  backoffMultiplier: 2,
  useExponentialBackoff: true,
};

export class RetryManager {
  private options: RetryOptions;

  constructor(options?: Partial<RetryOptions>) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async execute<T>(fn: () => Promise<T>, _operationName = 'Operation'): Promise<T> {
    let lastError: Error | undefined;
    let attempt = 0;

    while (attempt <= this.options.maxRetries) {
      try {
        const result = await fn();
        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (this.options.isRetryable && !this.options.isRetryable(lastError)) {
          throw lastError;
        }

        if (attempt >= this.options.maxRetries) {
          throw lastError;
        }

        const delay = this.calculateDelay(attempt);

        if (this.options.onRetry) {
          this.options.onRetry(attempt + 1, lastError, delay);
        }

        await this.sleep(delay);

        attempt++;
      }
    }
    throw lastError || new Error('Unknown error');
  }

  async executeAll<T>(
    operations: Array<() => Promise<T>>,
    operationNames?: string[],
  ): Promise<T[]> {
    return Promise.all(
      operations.map((fn, index) => {
        const name = operationNames?.[index] || `Operation ${index + 1}`;
        return this.execute(fn, name);
      }),
    );
  }

  private calculateDelay(attempt: number): number {
    if (!this.options.useExponentialBackoff) {
      return Math.min(this.options.initialDelay, this.options.maxDelay);
    }
    const delay = this.options.initialDelay * this.options.backoffMultiplier ** attempt;
    return Math.min(delay, this.options.maxDelay);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  updateOptions(options: Partial<RetryOptions>): void {
    this.options = { ...this.options, ...options };
  }

  getOptions(): Readonly<RetryOptions> {
    return { ...this.options };
  }
}

export const RetryPresets = {
  quick: new RetryManager({
    maxRetries: 2,
    initialDelay: 500,
    maxDelay: 2000,
    backoffMultiplier: 2,
    useExponentialBackoff: true,
  }),

  standard: new RetryManager({
    maxRetries: 3,
    initialDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
    useExponentialBackoff: true,
  }),

  aggressive: new RetryManager({
    maxRetries: 5,
    initialDelay: 2000,
    maxDelay: 30000,
    backoffMultiplier: 2,
    useExponentialBackoff: true,
  }),

  api: new RetryManager({
    maxRetries: 3,
    initialDelay: 2000,
    maxDelay: 15000,
    backoffMultiplier: 2.5,
    useExponentialBackoff: true,
    isRetryable: (error: Error) => {
      const retryableMessages = [
        'ECONNRESET',
        'ETIMEDOUT',
        'ENOTFOUND',
        '429',
        '500',
        '502',
        '503',
        '504',
      ];
      return retryableMessages.some((msg) => error.message.includes(msg));
    },
  }),
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  options?: Partial<RetryOptions>,
  operationName?: string,
): Promise<T> {
  const manager = new RetryManager(options);
  return manager.execute(fn, operationName);
}
