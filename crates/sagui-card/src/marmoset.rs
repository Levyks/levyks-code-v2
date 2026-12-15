use std::time::Duration;

use sagui::core::event::{Event, Propagation};
use sagui::core::geometry::{
    BoxConstraints, RoundedRect, Vec2,
};
use sagui::core::render::PaintCx;
use sagui::core::tree::{
    NodeFlags, TreeLayoutCx, UiTree, Widget,
};
use sagui::prelude::*;

/// A white-tufted marmoset, or "sagui", drawn in code.
/// He watches the pointer, and loves having his head petted.
pub fn marmoset(tufts: RwSignal<f64>) -> impl View {
    Marmoset {
        tufts,
        pointer: None,
        looking_at: Vec2::ZERO,
        petting: 0.0,
        gaze: Vec2::ZERO,
        is_dozing: false,
        bliss: 0.0,
        eyelids: 0.0,
        fluff: 0.0,
        last_tick: None,
    }
}

struct Marmoset {
    tufts: RwSignal<f64>,
    pointer: Option<Point>,
    // What he wants to do...
    looking_at: Vec2,
    petting: f64,
    is_dozing: bool,
    // ...and how far he got, because nothing moves in an instant.
    gaze: Vec2,
    bliss: f64,
    eyelids: f64,
    fluff: f64,
    /// Empty while he is still, so rest does not count as motion.
    last_tick: Option<Duration>,
}

impl View for Marmoset {
    fn build(self, tree: &mut UiTree) -> NodeId {
        tree.insert_widget(self, Default::default())
    }
}

impl Widget for Marmoset {
    fn measure(
        &mut self,
        _cx: &mut TreeLayoutCx<'_>,
        _children: &[NodeId],
        constraints: BoxConstraints,
    ) -> Size {
        constraints.constrain(Size::new(400.0, 290.0))
    }

    fn event(
        &mut self,
        cx: &mut Cx<'_>,
        event: &Event,
        bounds: Rect,
        _state: NodeFlags,
    ) -> Propagation {
        match *event {
            Event::PointerMove { pos, .. } => {
                let head = scene_origin(bounds) + HEAD;
                let offset = pos - head;
                let distance = offset.hypot();
                self.looking_at = offset / distance.max(90.0);
                if let Some(last) = self.pointer
                    && distance < HEAD_RADIUS
                {
                    let stroke = (pos - last).hypot() / 400.0;
                    self.petting =
                        (self.petting + stroke).min(1.0);
                }
                self.pointer = Some(pos);
            }
            Event::PointerLeave => {
                self.looking_at = Vec2::ZERO;
                self.pointer = None;
            }
            _ => return Propagation::Continue,
        }
        cx.request_paint();
        Propagation::Continue
    }

    /// On touch screens, stroking his head sideways pets him.
    /// Any other drag scrolls the page, as usual.
    fn claims_touch_drag(
        &self,
        pos: Point,
        dx: f64,
        dy: f64,
        bounds: Rect,
    ) -> bool {
        let head = scene_origin(bounds) + HEAD;
        let is_on_head = (pos - head).hypot() < HEAD_RADIUS;
        is_on_head && dx.abs() > dy.abs()
    }

    /// Only asks for another frame while something is moving.
    fn tick(&mut self, now: Duration) -> (bool, bool) {
        let seconds = self.last_tick.map_or(0.016, |last| {
            now.saturating_sub(last).as_secs_f64()
        });

        let gaze = self.looking_at - self.gaze;
        let bliss = self.petting - self.bliss;
        // He dozes off easily, but is in no hurry to come back.
        let threshold = if self.is_dozing { 0.3 } else { 0.5 };
        self.is_dozing = self.petting > threshold;
        let closed = if self.is_dozing { 1.0 } else { 0.0 };
        let eyelids = closed - self.eyelids;
        let puffed = 1.0 + 0.3 * self.bliss;
        let fluff = self.tufts.get() * puffed - self.fluff;

        let is_moving = self.petting > 0.0
            || gaze.hypot() > 0.005
            || bliss.abs() > 0.005
            || eyelids.abs() > 0.005
            || fluff.abs() > 0.005;
        if is_moving {
            let ease = 1.0 - (-10.0 * seconds).exp();
            self.gaze += gaze * ease;
            self.bliss += bliss * ease;
            // Eyes get heavy slowly, and open in a blink.
            let pace = if self.is_dozing { 6.0 } else { 18.0 };
            self.eyelids +=
                eyelids * (1.0 - (-pace * seconds).exp());
            self.fluff += fluff * ease;
            self.petting =
                (self.petting - 0.4 * seconds).max(0.0);
        }
        self.last_tick = is_moving.then_some(now);
        (is_moving, is_moving)
    }

    fn paint(
        &self,
        cx: &mut PaintCx<'_>,
        bounds: Rect,
        _state: NodeFlags,
    ) {
        let theme = *cx.theme();
        // Pupils shrink in bright light, like real ones.
        let is_bright = theme.window_bg.r > 128;
        let pupil = if is_bright { 4.5 } else { 8.0 };

        let scene = RoundedRect::from_rect(bounds, 10.0);
        cx.fill_rounded_rect(scene, theme.surface_alt_bg);
        cx.with_clip(bounds, |cx| {
            let origin = scene_origin(bounds).to_vec2();
            let mut brush = Brush2d { cx, origin };
            brush.tail(self.gaze.x);
            brush.circle(0.0, 208.0, 60.0, FUR);
            brush.tufts(self.fluff);
            brush.branch(bounds.width());
            brush.face();
            brush.blush(self.bliss);
            brush.eyes(self.gaze, self.eyelids, pupil);
            brush.mouth(self.bliss);
        });
    }
}

/// Everything is drawn around the top center of the scene.
fn scene_origin(bounds: Rect) -> Point {
    Point::new(bounds.center().x, bounds.y0)
}

const HEAD: Vec2 = Vec2::new(0.0, 116.0);
const HEAD_RADIUS: f64 = 70.0;
const BRANCH: f64 = 200.0;

const FUR: Color = Color::from_hex(0x6F625E);
const ARM: Color = Color::from_hex(0x5F5350);
const DARK_FUR: Color = Color::from_hex(0x4A403E);
const PALE_FUR: Color = Color::from_hex(0xA99E9A);
const WHITE_FUR: Color = Color::from_hex(0xFBF8F4);
const SKIN: Color = Color::from_hex(0xD9AE93);
const TONGUE: Color = Color::from_hex(0xE8788A);
const AMBER: Color = Color::from_hex(0xE0922F);
const INK: Color = Color::from_hex(0x211A1C);
const BARK: Color = Color::from_hex(0x6B4F3A);
const LEAF: Color = Color::from_hex(0x6FA36A);

struct Brush2d<'a, 'b> {
    cx: &'a mut PaintCx<'b>,
    origin: Vec2,
}

impl Brush2d<'_, '_> {
    fn circle(&mut self, x: f64, y: f64, r: f64, color: Color) {
        let center = Point::new(x, y) + self.origin;
        self.cx.fill_circle(center, r, color);
    }

    /// A pointed shape, good for both hair and leaves.
    fn lock(
        &mut self,
        root: Vec2,
        along: Vec2,
        w: f64,
        c: Color,
    ) {
        let root = (root + self.origin).to_point();
        let tip = root + along;
        let side = Vec2::new(-along.y, along.x).normalize() * w;
        let belly = root + along * 0.45;
        let path = PathGeometry::new()
            .move_to(root)
            .quad_to(belly + side, tip)
            .quad_to(belly - side, root)
            .close();
        self.cx.fill_path(path, c);
    }

    /// A thick line with round ends.
    fn limb(
        &mut self,
        from: Point,
        to: Point,
        w: f64,
        c: Color,
    ) {
        let path = PathGeometry::new()
            .move_to(from + self.origin)
            .line_to(to + self.origin);
        let style = StrokeStyle {
            cap: StrokeLineCap::Round,
            ..StrokeStyle::solid(w)
        };
        self.cx.stroke_path(path, c, style);
    }

    /// A line that is `bend` lower in the middle.
    fn arc(&mut self, x: f64, y: f64, half: f64, bend: f64) {
        let middle = Point::new(x, y) + self.origin;
        let half = Vec2::new(half, 0.0);
        let path =
            PathGeometry::new().move_to(middle - half).quad_to(
                middle + Vec2::new(0.0, bend),
                middle + half,
            );
        self.cx.stroke_path(path, INK, StrokeStyle::solid(2.8));
    }

    fn tail(&mut self, sway: f64) {
        for i in 0..26 {
            let t = f64::from(i) / 25.0;
            let curl = 26.0 * (t * 3.0).sin() + 14.0 * sway * t;
            let is_ring = i % 6 < 3;
            let color =
                if is_ring { DARK_FUR } else { PALE_FUR };
            self.circle(
                34.0 + curl,
                BRANCH + t * 84.0,
                9.0,
                color,
            );
        }
    }

    fn tufts(&mut self, fluff: f64) {
        let layers =
            [(1.1, 11.0, PALE_FUR), (1.0, 8.0, WHITE_FUR)];
        for (reach, width, color) in layers {
            for i in 0..13 {
                let t = f64::from(i) / 12.0;
                let angle = -1.25 + 2.2 * t;
                let ragged = 46.0 + 9.0 * (t * 19.0).sin();
                let length = ragged * fluff * reach;
                // Long hair gives in to gravity.
                let droop = 0.12 * fluff;
                for side in [-1.0, 1.0] {
                    let ear =
                        Vec2::new(44.0 * side, 14.0 * angle);
                    let way = Vec2::new(
                        angle.cos() * side,
                        angle.sin() + droop,
                    );
                    self.lock(
                        HEAD + ear,
                        way * length,
                        width,
                        color,
                    );
                }
            }
        }
    }

    fn branch(&mut self, width: f64) {
        let left =
            Point::new(-width / 2.0, BRANCH) + self.origin;
        for side in [-1.0, 1.0] {
            let shoulder = Point::new(50.0 * side, 168.0);
            let wrist = Point::new(43.0 * side, BRANCH);
            self.limb(shoulder, wrist, 24.0, ARM);
        }
        let log = Rect::from_origin_size(left, (width, 18.0));
        self.cx.fill_rect(log, BARK);
        for (x, lean) in
            [(-120.0, -34.0), (-98.0, 20.0), (112.0, 30.0)]
        {
            let stem = Vec2::new(x, BRANCH + 4.0);
            self.lock(stem, Vec2::new(lean, -34.0), 13.0, LEAF);
        }
        for side in [-1.0, 1.0] {
            for finger in 0..4_u8 {
                let x = side * (33.0 + 7.0 * f64::from(finger));
                let knuckle = Point::new(x, BRANCH);
                // The middle fingers are the longest.
                let length =
                    [9.0, 12.0, 12.0, 9.0][finger as usize];
                let tip = knuckle + Vec2::new(0.0, length);
                self.limb(knuckle, tip, 6.0, DARK_FUR);
            }
        }
    }

    fn face(&mut self) {
        self.circle(0.0, 116.0, 58.0, FUR);
        self.circle(0.0, 96.0, 42.0, DARK_FUR);
        for side in [-1.0, 1.0] {
            self.circle(22.0 * side, 116.0, 25.0, SKIN);
        }
        self.circle(0.0, 142.0, 24.0, SKIN);
        // The white mark on the forehead that they all have.
        let forehead = Vec2::new(0.0, 66.0);
        let down = Vec2::new(0.0, 46.0);
        self.lock(forehead, down, 22.0, WHITE_FUR);
    }

    fn eyes(&mut self, gaze: Vec2, closed: f64, pupil: f64) {
        for side in [-1.0, 1.0] {
            let x = 22.0 * side;
            if closed > 0.9 {
                self.arc(x, 120.0, 11.0, -14.0);
                continue;
            }
            let (px, py) =
                (x + 5.5 * gaze.x, 115.0 + 5.5 * gaze.y);
            self.circle(x, 115.0, 14.5, INK);
            self.circle(x, 115.0, 13.0, AMBER);
            self.circle(px, py, pupil, INK);
            self.circle(px + 3.0, py - 3.5, 2.4, WHITE_FUR);
            self.eyelid(x, 115.0, 15.5, closed);
        }
    }

    fn blush(&mut self, bliss: f64) {
        let color = TONGUE.with_alpha((90.0 * bliss) as u8);
        for side in [-1.0, 1.0] {
            self.circle(36.0 * side, 138.0, 9.0, color);
        }
    }

    /// Covers the eye from the top. `closed` goes from 0 to 1.
    fn eyelid(&mut self, x: f64, y: f64, r: f64, closed: f64) {
        let eye = Point::new(x, y) + self.origin;
        let corner = eye - Vec2::new(r, r);
        let size = Size::new(2.0 * r, 2.0 * r * closed);
        let covered = Rect::from_origin_size(corner, size);
        self.cx.with_clip(covered, |cx| {
            cx.fill_circle(eye, r, SKIN);
        });
    }

    fn mouth(&mut self, bliss: f64) {
        self.circle(-3.5, 135.0, 3.5, INK);
        self.circle(3.5, 135.0, 3.5, INK);
        if bliss > 0.8 {
            self.circle(0.0, 154.0, 5.0, TONGUE);
        }
        self.arc(
            0.0,
            147.0,
            8.0 + 4.0 * bliss,
            4.0 + 12.0 * bliss,
        );
    }
}
