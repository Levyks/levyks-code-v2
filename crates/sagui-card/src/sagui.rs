use sagui::prelude::*;

use crate::marmoset::marmoset;
use crate::texts::Texts;

/// The card you see in the preview.
/// This exact file, compiled to WebAssembly.
pub fn sagui_card(texts: RwSignal<Texts>) -> impl View {
    // Switching languages updates each text in place.
    let t = move |text: fn(&Texts) -> &String| {
        move || texts.with(|texts| text(texts).clone())
    };
    let paragraph = move |text| {
        text_block(t(text))
            .font_size(15.0)
            .wrapping(TextWrapping::Wrap)
    };
    let tufts = RwSignal::new(1.0);

    vstack((
        label("sagui").font_size(34.0).bold(),
        paragraph(|t| &t.tagline),
        paragraph(|t| &t.why),
        paragraph(|t| &t.how),
        paragraph(|t| &t.proof),
        paragraph(|t| &t.cafune),
        marmoset(tufts),
        label(t(|t| &t.tufts)).muted(),
        slider(tufts, 0.3, 3.0).step(0.01),
    ))
    .spacing(16.0)
    .align(Alignment::Stretch)
}
