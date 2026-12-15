/** What `crates/trixdb-wasm` answers with, after running the statements. */
export type RunOutcome =
  | { type: 'rows'; columns: Column[]; rows: (string | null)[][]; isTruncated: boolean }
  | { type: 'changed'; count: number }
  | { type: 'done' };

export interface Column {
  name: string;
  isNumber: boolean;
}

/** What the worker says. It takes one script at a time, as plain text. */
export type WorkerReply =
  | { type: 'ready' }
  | { type: 'loadFailed' }
  | { type: 'finished'; outcome: RunOutcome; milliseconds: number }
  | { type: 'rejected'; message: string }
  | { type: 'crashed' };
