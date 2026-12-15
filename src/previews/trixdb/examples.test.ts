// @vitest-environment node
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { initSync, Playground } from '../../../crates/trixdb-wasm/pkg/trixdb_wasm';
import { examples } from './examples';
import type { RunOutcome } from './protocol';
import { setupScript, tables } from './tables';

initSync({ module: readFileSync('crates/trixdb-wasm/pkg/trixdb_wasm_bg.wasm') });
const playground = new Playground(setupScript());
const run = (sql: string) => JSON.parse(playground.run(sql)) as RunOutcome;

it.each(examples)('runs the $id example', ({ sql }) => {
  // As on the page, where the note comes first.
  expect(run(`-- Note\n${sql}`)).toMatchObject({ type: 'rows', rows: expect.arrayContaining([expect.anything()]) });
});

it('starts every run from the same tables', () => {
  run('DELETE FROM emp; COMMIT;');
  expect(run('SELECT * FROM emp')).toMatchObject({ rows: { length: tables[0]!.rows.length } });
});
