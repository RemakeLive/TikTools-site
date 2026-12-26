//! One mesh at a time. Only init can allocate, so the host's typed-array views
//! stay valid for the lifetime of the batch. No per-object imports or calls.
#[cfg(target_feature = "simd128")]
use std::arch::wasm32::*;
use std::cell::RefCell;

type Pose = [f64; 14]; // position, unit quaternion, stretch, tint, glow
type Row = [f32; 16]; // InstanceStream's GPU layout
type Planes = [[[f64; 2]; 4]; 3]; // each axis holds both opposing planes

#[derive(Default)]
#[repr(C)]
pub struct Scene {
    center: [f64; 3],
    half: [f64; 3],
    camera: Planes,
    light: Planes,
}

#[derive(Default)]
struct Arena {
    scene: Scene,
    poses: Vec<Pose>,
    rows: Vec<Row>,
    ranges: [u32; 3], // visible count, shadow offset, shadow count
}

thread_local! { static STATE: RefCell<Arena> = RefCell::default(); }

#[no_mangle]
pub extern "C" fn init(n: usize) {
    assert!(n <= 100_000);
    STATE.with_borrow_mut(|s| {
        s.poses.resize(n, [0.; 14]);
        s.rows.resize(n * 2, [0.; 16]);
    });
}

#[no_mangle]
pub extern "C" fn scene() -> *mut Scene {
    STATE.with_borrow_mut(|s| &mut s.scene as *mut _)
}

#[no_mangle]
pub extern "C" fn poses() -> *mut Pose {
    STATE.with_borrow_mut(|s| s.poses.as_mut_ptr())
}

#[no_mangle]
pub extern "C" fn rows() -> *mut Row {
    STATE.with_borrow_mut(|s| s.rows.as_mut_ptr())
}

#[no_mangle]
pub extern "C" fn ranges() -> *mut u32 {
    STATE.with_borrow_mut(|s| s.ranges.as_mut_ptr())
}

#[cfg(not(target_feature = "simd128"))]
#[inline(always)]
fn outside(planes: &Planes, center: [f64; 3], half: [f64; 3], m: &[f64; 12]) -> bool {
    for axis in planes {
        for side in 0..2 {
            let [a, b, c, d] = axis.map(|pair| pair[side]);
            let extent = |k: usize| (a * m[k] + b * m[k + 4] + c * m[k + 8]).abs() * half[k];
            let reach = extent(0) + extent(1) + extent(2);
            if a * center[0] + b * center[1] + c * center[2] + d < -reach * 1.001 - 0.001 {
                return true;
            }
        }
    }
    false
}

#[cfg(target_feature = "simd128")]
#[inline(always)]
fn outside(planes: &Planes, center: [f64; 3], half: [f64; 3], m: &[f64; 12]) -> bool {
    // Pair opposing sides of each axis, keeping math.ts's f64 operation order.
    for axis in planes {
        let [a, b, c, d] = axis.map(|[lo, hi]| f64x2(lo, hi));
        let dot = |x, y, z| {
            f64x2_add(
                f64x2_add(f64x2_mul(a, f64x2_splat(x)), f64x2_mul(b, f64x2_splat(y))),
                f64x2_mul(c, f64x2_splat(z)),
            )
        };
        let extent = |k: usize| {
            let projected = dot(m[k], m[k + 4], m[k + 8]);
            f64x2_mul(f64x2_abs(projected), f64x2_splat(half[k]))
        };
        let reach = f64x2_add(f64x2_add(extent(0), extent(1)), extent(2));
        let limit = f64x2_sub(f64x2_mul(reach, f64x2_splat(-1.001)), f64x2_splat(0.001));
        let distance = f64x2_add(dot(center[0], center[1], center[2]), d);
        if v128_any_true(f64x2_lt(distance, limit)) {
            return true;
        }
    }
    false
}

#[no_mangle]
pub extern "C" fn fill(dy: f64, casts: bool) {
    STATE.with_borrow_mut(|s| {
        let scene = &s.scene;
        let n = s.poses.len();
        let (mut visible, mut shadows, mut same) = (0, 0, true);
        for &[px, py, pz, x, y, z, w, sx, sy, sz, r, g, b, glow] in &s.poses {
            let m = [
                (1. - 2. * (y*y + z*z)) * sx, 2. * (x*y - z*w) * sy, 2. * (x*z + y*w) * sz, px,
                2. * (x*y + z*w) * sx, (1. - 2. * (x*x + z*z)) * sy, 2. * (y*z - x*w) * sz, py + dy,
                2. * (x*z - y*w) * sx, 2. * (y*z + x*w) * sy, (1. - 2. * (x*x + y*y)) * sz, pz,
            ];
            let [cx, cy, cz] = scene.center;
            let center = [0, 4, 8].map(|k| m[k]*cx + m[k+1]*cy + m[k+2]*cz + m[k+3]);
            let draw = !outside(&scene.camera, center, scene.half, &m);
            let shadow = casts && !outside(&scene.light, center, scene.half, &m);
            if !draw && !shadow {
                continue;
            }
            // Copy the common prefix only at the first different decision.
            if same && draw != shadow {
                s.rows.copy_within(..visible, n);
                shadows = visible;
                same = false;
            }
            let mut row = [0.; 16];
            row[..12].copy_from_slice(&m.map(|v| v as f32));
            row[12..].copy_from_slice(&[r as f32, g as f32, b as f32, glow as f32]);
            if draw {
                s.rows[visible] = row;
                visible += 1;
            }
            if shadow && !same {
                s.rows[n + shadows] = row;
                shadows += 1;
            }
        }
        s.ranges = if same {
            [visible as u32, 0, visible as u32]
        } else {
            s.rows.copy_within(n..n + shadows, visible);
            [visible as u32, visible as u32, shadows as u32]
        };
    });
}
