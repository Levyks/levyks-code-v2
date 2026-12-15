import { ref, type Ref } from 'vue';
import type { RunOutcome, WorkerReply } from './protocol';
import TrixdbWorker from './worker?worker';

/** Longer than any sensible query, shorter than a visitor's patience. */
const TIME_LIMIT = 10_000;

export type QueryResult = { type: 'finished'; outcome: RunOutcome; milliseconds: number };

export type QueryFailure =
  | { type: 'rejected'; message: string }
  | { type: 'loadFailed' | 'crashed' | 'timedOut' };

export interface SqlEngine {
  isReady: Readonly<Ref<boolean>>;
  /** Runs the statements on a fresh clone of the database. One call at a time. */
  run(sql: string): Promise<QueryResult | QueryFailure>;
  close(): void;
}

/** Starts downloading TrixDB right away, so it is likely to be ready by the first query. */
export function openEngine(): SqlEngine {
  const isReady = ref(false);
  let failedToLoad = false;
  let worker = start();

  function start(): Worker {
    isReady.value = false;
    const next = new TrixdbWorker();
    next.addEventListener('message', ({ data }: MessageEvent<WorkerReply>) => {
      if (data.type === 'ready') isReady.value = true;
      if (data.type === 'loadFailed') failedToLoad = true;
    });
    return next;
  }

  function restart() {
    worker.terminate();
    failedToLoad = false;
    worker = start();
  }

  return {
    isReady,
    close: () => worker.terminate(),
    run(sql) {
      if (failedToLoad) restart();
      return new Promise((resolve) => {
        let timer: ReturnType<typeof setTimeout> | undefined;

        function finish(result: QueryResult | QueryFailure) {
          clearTimeout(timer);
          worker.removeEventListener('message', listen);
          if (result.type === 'crashed' || result.type === 'timedOut') restart();
          resolve(result);
        }

        // Only the query counts towards the limit, not the download.
        function startTimer() {
          timer = setTimeout(() => finish({ type: 'timedOut' }), TIME_LIMIT);
        }

        function listen({ data }: MessageEvent<WorkerReply>) {
          if (data.type === 'ready') startTimer();
          else finish(data);
        }

        worker.addEventListener('message', listen);
        if (isReady.value) startTimer();
        worker.postMessage(sql);
      });
    },
  };
}
