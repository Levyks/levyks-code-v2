/** Runs TrixDB away from the page, so that a heavy query cannot freeze it. */
import init, { Playground } from '../../../crates/trixdb-wasm/pkg/trixdb_wasm';
import type { RunOutcome, WorkerReply } from './protocol';
import { setupScript } from './tables';

const reply = (message: WorkerReply) => postMessage(message);

const opening = init().then(() => new Playground(setupScript()));

opening.then(
  () => reply({ type: 'ready' }),
  (error: unknown) => {
    console.error(error);
    reply({ type: 'loadFailed' });
  },
);

addEventListener('message', async ({ data: sql }: MessageEvent<string>) => {
  const playground = await opening;
  const start = performance.now();
  try {
    const outcome = JSON.parse(playground.run(sql)) as RunOutcome;
    reply({ type: 'finished', outcome, milliseconds: performance.now() - start });
  } catch (error) {
    // Errors from the database are text. Anything else means that the database itself broke.
    if (typeof error === 'string') return reply({ type: 'rejected', message: error });
    console.error(error);
    reply({ type: 'crashed' });
  }
});
