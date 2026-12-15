//! Connects the website to the card in `sagui.rs`: starts it in the page, then keeps
//! its texts and colors in sync through signals. The card is built only once.

// Named after the file shown on the website, but `mod sagui` would clash with the crate.
#[path = "sagui.rs"]
mod card;
mod marmoset;
mod texts;

use std::cell::RefCell;
use std::sync::Arc;

use card::sagui_card;
use sagui::prelude::*;
use texts::Texts;
use wasm_bindgen::prelude::*;

struct Bridge {
    texts: RwSignal<Texts>,
    theme: RwSignal<Theme>,
    dispatcher: Option<UiDispatcher>,
}

thread_local! {
    static BRIDGE: RefCell<Option<Bridge>> = const { RefCell::new(None) };
}

/// Renders the card into the element with the id `sagui-root`. Can only be called once per page.
#[wasm_bindgen]
pub fn start(font: &[u8], texts: Texts, colors: &[u32]) {
    let texts = RwSignal::new(texts);
    let theme = RwSignal::new(parse_theme(colors));
    BRIDGE.set(Some(Bridge {
        texts,
        theme,
        dispatcher: None,
    }));

    App::new()
        .title("sagui")
        .size(480.0, 600.0)
        .theme(theme)
        .font_bytes(Arc::<[u8]>::from(font))
        .on_dispatcher_ready(|dispatcher| {
            BRIDGE.with_borrow_mut(|bridge| {
                if let Some(bridge) = bridge {
                    bridge.dispatcher = Some(dispatcher);
                }
            });
        })
        .run(move || {
            // Without horizontal scrolling, the text wraps to the width of the preview.
            scroll_viewer(
                sagui_card(texts).margin(Insets::uniform(20.0)),
            )
            .horizontal_scrollbar(ScrollBarVisibility::Disabled)
        });
}

#[wasm_bindgen]
pub fn set_texts(texts: Texts) {
    update(|bridge| bridge.texts.set(texts));
}

#[wasm_bindgen]
pub fn set_colors(colors: &[u32]) {
    update(|bridge| bridge.theme.set(parse_theme(colors)));
}

fn update(change: impl FnOnce(&Bridge)) {
    BRIDGE.with_borrow(|bridge| {
        if let Some(bridge) = bridge {
            change(bridge);
            // Wakes the event loop, which otherwise sleeps until there is input.
            if let Some(dispatcher) = &bridge.dispatcher {
                dispatcher.post(|| {});
            }
        }
    });
}

/// Colors as `0xRRGGBB`, in the order that `saguiCard.ts` reads them from the page.
fn parse_theme(colors: &[u32]) -> Theme {
    let color = |index: usize| Color::from_hex(colors[index]);
    Theme {
        window_bg: color(0),
        surface_bg: color(1),
        surface_alt_bg: color(2),
        border: color(3),
        text: color(4),
        muted_text: color(5),
        accent: color(6),
        accent_hover: color(6),
        accent_pressed: color(6),
        accent_text: color(7),
        focus_ring: color(6),
        scrollbar_track: color(3),
        scrollbar_thumb: color(5),
    }
}
