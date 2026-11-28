export const TILE_X = 50;
export const TILE_Y = 28.9;
export const ORIGIN_X = 1090;
export const ORIGIN_Y = 190;

export type Point3 = [x: number, y: number, z: number];
export type Box = { x: number; y: number; z: number; w: number; d: number; h: number };

export const project = ([x, y, z]: Point3): [number, number] => [
  ORIGIN_X + (x - y) * TILE_X,
  ORIGIN_Y + (x + y) * TILE_Y - z,
];

export const points = (corners: Point3[]) =>
  corners
    .map((corner) =>
      project(corner)
        .map((n) => n.toFixed(1))
        .join(","),
    )
    .join(" ");

export const centeredBox = (
  cx: number,
  cy: number,
  w: number,
  d: number,
  h: number,
  z = 0,
): Box => ({
  x: cx - w / 2,
  y: cy - d / 2,
  z,
  w,
  d,
  h,
});

// The camera looks from +x/+y, so only the top, the +y face (front-left) and the +x face (front-right) show
export const boxFaces = ({ x, y, z, w, d, h }: Box) => ({
  top: points([
    [x, y, z + h],
    [x + w, y, z + h],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]),
  left: points([
    [x, y + d, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x, y + d, z + h],
  ]),
  right: points([
    [x + w, y, z],
    [x + w, y + d, z],
    [x + w, y + d, z + h],
    [x + w, y, z + h],
  ]),
});

// A rectangle on the front-left face; u runs along x in tiles, v is the height above the box's base
export const frontRect = ({ x, y, z, d }: Box, u0: number, v0: number, u1: number, v1: number) =>
  points([
    [x + u0, y + d, z + v0],
    [x + u1, y + d, z + v0],
    [x + u1, y + d, z + v1],
    [x + u0, y + d, z + v1],
  ]);

export const sideRect = ({ x, y, z, w }: Box, u0: number, v0: number, u1: number, v1: number) =>
  points([
    [x + w, y + u0, z + v0],
    [x + w, y + u1, z + v0],
    [x + w, y + u1, z + v1],
    [x + w, y + u0, z + v1],
  ]);

// A floor circle of radius r tiles projects to an axis-aligned ellipse
export const isoEllipse = (x: number, y: number, z: number, r: number) => {
  const [cx, cy] = project([x, y, z]);
  return { cx, cy, rx: r * Math.SQRT2 * TILE_X, ry: r * Math.SQRT2 * TILE_Y };
};
