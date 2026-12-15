// Compiles a crate to WebAssembly: node scripts/build-wasm.mjs <crate>. Needs the Rust toolchain and:
//   rustup target add wasm32-unknown-unknown
//   cargo install wasm-bindgen-cli --version 0.2.130
// The output is committed, so building the website itself does not need Rust.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const crate = process.argv[2];
const cwd = fileURLToPath(new URL(`../crates/${crate}`, import.meta.url));
const run = (command, ...args) => execFileSync(command, args, { cwd, stdio: 'inherit' });

run('cargo', 'build', '--release', '--locked', '--target', 'wasm32-unknown-unknown');
run(
  'wasm-bindgen',
  ...['--target', 'web', '--out-dir', 'pkg', '--remove-name-section', '--remove-producers-section'],
  `target/wasm32-unknown-unknown/release/${crate.replaceAll('-', '_')}.wasm`,
);
