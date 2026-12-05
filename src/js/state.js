/* Shared mutable state used across modules (was closure variables in the single-file version). */
export const state = {
  burst: 0,      // particle warp burst (loader open, form send)
  vel: 0,        // smoothed scroll velocity
  smx: 0, smy: 0, // smoothed pointer position (-0.5..0.5)
  T: 0,          // running time (s)
  lbOpen: false, // lightbox open
  pinOn: false,  // projects section is pinned
  heroP: 0,      // hero scroll progress 0..1
  shatterS: 0,   // glass-shatter progress shared by portrait + hero text
  impactX: 0, impactY: 0, // shatter impact point (viewport px)
};
