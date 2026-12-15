/* tslint:disable */
/* eslint-disable */

/**
 * The website fills this in, in the visitor's language,
 * so a new language needs no changes here.
 */
export class Texts {
    free(): void;
    [Symbol.dispose](): void;
    constructor();
    cafune: string;
    how: string;
    proof: string;
    tagline: string;
    tufts: string;
    why: string;
}

export function set_colors(colors: Uint32Array | number[]): void;

export function set_texts(texts: Texts): void;

/**
 * Renders the card into the element with the id `sagui-root`. Can only be called once per page.
 */
export function start(font: Uint8Array | number[], texts: Texts, colors: Uint32Array | number[]): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_get_texts_cafune: (a: number) => [number, number];
    readonly __wbg_get_texts_how: (a: number) => [number, number];
    readonly __wbg_get_texts_proof: (a: number) => [number, number];
    readonly __wbg_get_texts_tagline: (a: number) => [number, number];
    readonly __wbg_get_texts_tufts: (a: number) => [number, number];
    readonly __wbg_get_texts_why: (a: number) => [number, number];
    readonly __wbg_set_texts_cafune: (a: number, b: number, c: number) => void;
    readonly __wbg_set_texts_how: (a: number, b: number, c: number) => void;
    readonly __wbg_set_texts_proof: (a: number, b: number, c: number) => void;
    readonly __wbg_set_texts_tagline: (a: number, b: number, c: number) => void;
    readonly __wbg_set_texts_tufts: (a: number, b: number, c: number) => void;
    readonly __wbg_set_texts_why: (a: number, b: number, c: number) => void;
    readonly __wbg_texts_free: (a: number, b: number) => void;
    readonly set_colors: (a: number, b: number) => void;
    readonly set_texts: (a: number) => void;
    readonly start: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly texts_empty: () => number;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___js_sys_f203e7b7a2f872e___Function_fn_wasm_bindgen_359aafc7e11a3585___JsValue_____wasm_bindgen_359aafc7e11a3585___sys__Undefined___js_sys_f203e7b7a2f872e___Function_fn_wasm_bindgen_359aafc7e11a3585___JsValue_____wasm_bindgen_359aafc7e11a3585___sys__Undefined_______true_: (a: number, b: number, c: any, d: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue__core_f0fd674eaa06beef___result__Result_____wasm_bindgen_359aafc7e11a3585___JsError___true_: (a: number, b: number, c: any) => [number, number];
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true_: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__19: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__20: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__21: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__22: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__23: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__24: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke___wasm_bindgen_359aafc7e11a3585___JsValue______true__25: (a: number, b: number, c: any) => void;
    readonly wasm_bindgen_359aafc7e11a3585___convert__closures_____invoke_______true_: (a: number, b: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
