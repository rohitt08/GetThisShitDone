export interface WorkerCallOptions {
  signal?: AbortSignal;
  hardCancel?: boolean;
  timeoutMs?: number;
  onProgress?: (progress: number) => void;
}

export interface WorkerErrorShape {
  message: string;
  code: string;
  name: string;
}

export class WorkerCallError extends Error {
  readonly code: string;

  constructor(message: string, code = "worker_error", name = "WorkerCallError") {
    super(message);
    this.name = name;
    this.code = code;
  }
}

export type WorkerResponseMessage =
  | { type: "progress"; id: number; progress: number }
  | { type: "result"; id: number; value: unknown }
  | { type: "error"; id: number; error: WorkerErrorShape };

export type WorkerRequestMessage =
  | { type: "call"; id: number; method: string; payload: unknown }
  | { type: "cancel"; id: number };

export interface WorkerLike {
  postMessage: (message: unknown) => void;
  terminate: () => void;
  addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

export interface WorkerMethodSpec {
  payload: unknown;
  result: unknown;
}

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  onProgress?: (progress: number) => void;
  timeoutId?: ReturnType<typeof setTimeout>;
  cleanupSignal?: () => void;
}

export function createWorkerClient<
  Spec extends Record<keyof Spec & string, WorkerMethodSpec>
>(factory: () => WorkerLike) {
  let worker: WorkerLike | null = null;
  let nextId = 1;
  const pending = new Map<number, PendingCall>();

  const clearPending = (id: number): PendingCall | undefined => {
    const entry = pending.get(id);
    if (!entry) return undefined;
    pending.delete(id);
    if (entry.timeoutId) clearTimeout(entry.timeoutId);
    entry.cleanupSignal?.();
    return entry;
  };

  const resetWorker = (reason?: WorkerCallError) => {
    const current = worker;
    worker = null;
    if (current) {
      current.removeEventListener("message", onMessage as EventListener);
      current.removeEventListener("error", onCrash as EventListener);
      current.removeEventListener("messageerror", onCrash as EventListener);
      current.terminate();
    }
    if (reason) {
      for (const id of Array.from(pending.keys())) {
        const entry = clearPending(id);
        entry?.reject(reason);
      }
    }
  };

  const onMessage = (event: MessageEvent<WorkerResponseMessage>) => {
    const msg = event.data;
    if (!msg || typeof msg !== "object" || typeof msg.id !== "number") return;

    if (msg.type === "progress") {
      pending.get(msg.id)?.onProgress?.(msg.progress);
      return;
    }

    const entry = clearPending(msg.id);
    if (!entry) return;

    if (msg.type === "result") {
      entry.resolve(msg.value);
      return;
    }

    if (msg.type === "error") {
      entry.reject(
        new WorkerCallError(msg.error.message, msg.error.code, msg.error.name)
      );
    }
  };

  const onCrash = () => {
    resetWorker(
      new WorkerCallError("Background worker stopped unexpectedly.", "worker_crash")
    );
  };

  const ensureWorker = (): WorkerLike => {
    if (!worker) {
      worker = factory();
      worker.addEventListener("message", onMessage as EventListener);
      worker.addEventListener("error", onCrash as EventListener);
      worker.addEventListener("messageerror", onCrash as EventListener);
    }
    return worker;
  };

  const call = <K extends keyof Spec & string>(
    method: K,
    payload: Spec[K]["payload"],
    options: WorkerCallOptions = {}
  ): Promise<Spec[K]["result"]> => {
    const { signal, hardCancel = false, timeoutMs, onProgress } = options;

    if (signal?.aborted) {
      return Promise.reject(new WorkerCallError("Operation was cancelled.", "abort", "AbortError"));
    }

    const id = nextId++;
    const activeWorker = ensureWorker();

    return new Promise<Spec[K]["result"]>((resolve, reject) => {
      const entry: PendingCall = {
        resolve: resolve as (v: unknown) => void,
        reject,
        onProgress,
      };

      if (timeoutMs !== undefined && timeoutMs > 0) {
        entry.timeoutId = setTimeout(() => {
          const timedOut = clearPending(id);
          if (!timedOut) return;
          resetWorker(
            new WorkerCallError("The operation took too long and was stopped.", "timeout")
          );
          timedOut.reject(
            new WorkerCallError("The operation took too long and was stopped.", "timeout")
          );
        }, timeoutMs);
      }

      if (signal) {
        const handleAbort = () => {
          const aborted = clearPending(id);
          if (!aborted) return;
          if (hardCancel) {
            resetWorker(
              new WorkerCallError("Operation was cancelled.", "abort", "AbortError")
            );
          } else {
            worker?.postMessage({ type: "cancel", id } satisfies WorkerRequestMessage);
          }
          aborted.reject(new WorkerCallError("Operation was cancelled.", "abort", "AbortError"));
        };
        signal.addEventListener("abort", handleAbort, { once: true });
        entry.cleanupSignal = () => signal.removeEventListener("abort", handleAbort);
      }

      pending.set(id, entry);
      activeWorker.postMessage({ type: "call", id, method, payload } satisfies WorkerRequestMessage);
    });
  };

  return {
    call,
    dispose: () => {
      resetWorker(new WorkerCallError("Worker disposed.", "disposed"));
    },
  };
}
