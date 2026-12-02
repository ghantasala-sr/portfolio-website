/**
 * One framing rule for the hero diagram, shared by the WebGL scene, the SVG
 * fallback and the DOM label layer, so all three agree on where a node is.
 *
 * The resolved Argus topology is fitted whole into a band between the header
 * and the caption strip. Before this the camera sat close enough that the
 * top specialist hid under the header and the learning loop fell off the
 * bottom of the screen, so the diagram never read as one system.
 */

/** Resolved-state bounds in world units, with room for node glow. */
// minY reaches below the bottom row for the learning loop's return arc (ltm → DynamoDB),
// which bows about 0.7 under its endpoints.
export const GRAPH_BOUNDS = { minX: -5, maxX: 5, minY: -4.4, maxY: 2.5 } as const;

const GRAPH_W = GRAPH_BOUNDS.maxX - GRAPH_BOUNDS.minX;
const GRAPH_H = GRAPH_BOUNDS.maxY - GRAPH_BOUNDS.minY;
const GRAPH_CX = (GRAPH_BOUNDS.minX + GRAPH_BOUNDS.maxX) / 2;
const GRAPH_CY = (GRAPH_BOUNDS.minY + GRAPH_BOUNDS.maxY) / 2;

/** Clear of the 64px header. */
export const BAND_TOP = 76;
/** Room for the caption and legend strip. Mirrored in HeroFallback's CSS
 *  (`bottom-[150px] sm:bottom-[110px]`), so keep the two in step. */
export function bandBottom(width: number): number {
  return width < 640 ? 150 : 110;
}
/** Horizontal margin, as a fraction of width, each side. */
const SIDE = 0.02;

export const CAMERA_FOV = 42;
const TAN_HALF_FOV = Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180);

export interface HeroFrame {
  /** Screen pixels per world unit on the z = 0 plane. */
  ppu: number;
  /** Camera distance from the z = 0 plane. */
  distance: number;
  /** Camera y, chosen so the graph centres in the band. */
  camY: number;
  /** Camera x (the graph is centred horizontally). */
  camX: number;
  width: number;
  height: number;
}

export function heroFrame(width: number, height: number): HeroFrame {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const bandH = Math.max(80, h - BAND_TOP - bandBottom(w));
  const ppu = Math.min(bandH / GRAPH_H, (w * (1 - SIDE * 2)) / GRAPH_W);

  // Perspective camera: at distance D the z = 0 plane shows h / 2 pixels per
  // D·tan(fov/2) world units.
  const distance = h / (2 * ppu * TAN_HALF_FOV);

  // Put the graph centre at the band centre rather than the viewport centre.
  const bandCentreY = BAND_TOP + bandH / 2;
  const camY = GRAPH_CY - (h / 2 - bandCentreY) / ppu;

  return { ppu, distance, camY, camX: GRAPH_CX, width: w, height: h };
}

/** World → screen pixels, perspective-correct for points off the z = 0 plane.
 *  Ignores the small pointer-parallax rotation, which moves nodes a few px. */
export function projectToScreen(
  f: HeroFrame,
  x: number,
  y: number,
  z = 0,
): [number, number] {
  const k = f.distance / Math.max(0.001, f.distance - z);
  return [
    f.width / 2 + (x - f.camX) * f.ppu * k,
    f.height / 2 - (y - f.camY) * f.ppu * k,
  ];
}

/** viewBox for the SVG fallback: world units, y flipped. */
export const FALLBACK_VIEWBOX = `${GRAPH_BOUNDS.minX} ${-GRAPH_BOUNDS.maxY} ${GRAPH_W} ${GRAPH_H}`;
