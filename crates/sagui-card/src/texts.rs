use wasm_bindgen::prelude::*;

/// The website fills this in, in the visitor's language,
/// so a new language needs no changes here.
#[wasm_bindgen(getter_with_clone)]
#[derive(Clone, Default)]
pub struct Texts {
    pub tagline: String,
    pub why: String,
    pub how: String,
    pub proof: String,
    pub cafune: String,
    pub tufts: String,
}

#[wasm_bindgen]
impl Texts {
    #[wasm_bindgen(constructor)]
    pub fn empty() -> Self {
        Self::default()
    }
}
