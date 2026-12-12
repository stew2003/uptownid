/**
 * Turn a pixel mask into an SVG path, for shoes that have art but no outline SVG.
 *
 * Boundaries follow pixel edges and are wound clockwise around filled areas and
 * counter-clockwise around holes, so the default nonzero fill rule keeps the holes
 * open. Each loop is then simplified (Douglas-Peucker) to drop the staircase.
 */

type Point = [number, number]

export interface TraceOptions {
  /** How far (in pixels) the simplified outline may stray from the pixel edges. */
  tolerance?: number
  /** Loops enclosing less than this many pixels (specks and pinholes) are dropped. */
  minArea?: number
  /** Added to every coordinate, e.g. to move from canvas to viewBox space. */
  offset?: Point
}

/** Closed boundary loops of a mask (1 = filled), in pixel-corner coordinates. */
export function traceLoops(mask: Uint8Array, width: number, height: number): Point[][] {
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && mask[y * width + x] === 1
  const W = width + 1
  // Directed edges keyed by their start corner; a corner can start at most two (at a diagonal touch)
  const next = new Map<number, number[]>()
  const add = (x0: number, y0: number, x1: number, y1: number) => {
    const k = y0 * W + x0
    const list = next.get(k)
    if (list) list.push(y1 * W + x1)
    else next.set(k, [y1 * W + x1])
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!filled(x, y)) continue
      if (!filled(x, y - 1)) add(x, y, x + 1, y) // top: rightward
      if (!filled(x + 1, y)) add(x + 1, y, x + 1, y + 1) // right: downward
      if (!filled(x, y + 1)) add(x + 1, y + 1, x, y + 1) // bottom: leftward
      if (!filled(x - 1, y)) add(x, y + 1, x, y) // left: upward
    }
  }
  const loops: Point[][] = []
  for (const start of next.keys()) {
    while (next.get(start)?.length) {
      const loop: Point[] = []
      let at = start
      do {
        loop.push([at % W, Math.floor(at / W)])
        const out = next.get(at)!
        const to = out.pop()!
        if (!out.length) next.delete(at)
        at = to
      } while (at !== start)
      loops.push(loop)
    }
  }
  return loops
}

/** Shoelace area; positive for clockwise loops on a y-down canvas. */
export function area(loop: Point[]) {
  let a = 0
  for (let i = 0; i < loop.length; i++) {
    const [x0, y0] = loop[i]!
    const [x1, y1] = loop[(i + 1) % loop.length]!
    a += x0 * y1 - x1 * y0
  }
  return a / 2
}

function simplifyOpen(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points
  const [ax, ay] = points[0]!
  const [bx, by] = points[points.length - 1]!
  const len = Math.hypot(bx - ax, by - ay)
  let far = 0, index = 0
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i]!
    const d = len ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len : Math.hypot(px - ax, py - ay)
    if (d > far) { far = d; index = i }
  }
  if (far <= tolerance) return [points[0]!, points[points.length - 1]!]
  return [...simplifyOpen(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplifyOpen(points.slice(index), tolerance)]
}

/** Simplify a closed loop, splitting it at the point farthest from its first point. */
export function simplify(loop: Point[], tolerance: number): Point[] {
  const [ax, ay] = loop[0]!
  let far = 0
  for (let i = 1; i < loop.length; i++) {
    const d = Math.hypot(loop[i]![0] - ax, loop[i]![1] - ay)
    if (d > Math.hypot(loop[far]![0] - ax, loop[far]![1] - ay)) far = i
  }
  const first = simplifyOpen(loop.slice(0, far + 1), tolerance)
  const second = simplifyOpen([...loop.slice(far), loop[0]!], tolerance)
  return [...first.slice(0, -1), ...second.slice(0, -1)]
}

/** An SVG path "d" outlining the filled pixels of a mask, holes included. */
export function maskToPath(mask: Uint8Array, width: number, height: number, options: TraceOptions = {}): string {
  const { tolerance = 1, minArea = 30, offset = [0, 0] } = options
  const r = (n: number) => Math.round(n * 10) / 10
  return traceLoops(mask, width, height)
    .filter((loop) => Math.abs(area(loop)) >= minArea)
    .map((loop) => simplify(loop, tolerance))
    .filter((loop) => loop.length >= 3)
    .map((loop) => 'M' + loop.map(([x, y]) => `${r(x + offset[0])},${r(y + offset[1])}`).join('L') + 'Z')
    .join('')
}
