import { strip } from "./strip";

/** What the dots draw beside each section title. Paths sit in a 100 by 100 box. */
const paths = {
  // A graduation cap.
  study:
    "M50 18 L98 38 L50 58 L2 38Z M22 51 L50 63 L78 51 V68 C68 78 32 78 22 68Z M88 43 H92 V66 H88Z M86 68 H94 L96 82 H84Z",
  // The Gaza Strip, which the research maps.
  research: strip,
  // Code brackets.
  engineering: "M30 20 L38 28 L17 50 L38 72 L30 80 L2 50Z M70 20 L62 28 L83 50 L62 72 L70 80 L98 50Z M55 14 H65 L45 86 H35Z",
  // Three people, close together.
  community:
    "M50 14 A12 12 0 1 1 49.9 14Z M20 26 A9.5 9.5 0 1 1 19.9 26Z M80 26 A9.5 9.5 0 1 1 79.9 26Z M30 86 V60 C30 46 39 42 50 42 C61 42 70 46 70 60 V86Z M4 80 V62 C4 52 10 49 19 49 C22 49 24.500 49.500 26 50 C25 54 25 57 25 60 V80Z M96 80 V62 C96 52 90 49 81 49 C78 49 75.500 49.500 74 50 C75 54 75 57 75 60 V80Z",
};
export type Picture = keyof typeof paths;

/** About `most` points spread evenly inside the picture, from left to right, each from 0 to 1. */
export function pictureOf(name: Picture, most: number) {
  const size = 300;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d", { willReadFrequently: true })!;
  pen.scale(size / 100, size / 100);
  pen.fill(new Path2D(paths[name]));
  const { data } = pen.getImageData(0, 0, size, size);
  let area = 0;
  for (let i = 3; i < data.length; i += 4) area += data[i] > 128 ? 1 : 0;
  // Rows are offset by half a step, which packs the dots like a honeycomb.
  const step = Math.sqrt(area / most / 0.866);
  const points: [number, number][] = [];
  for (let row = 0, y = step / 2; y < size; row++, y += step * 0.866)
    for (let x = (row % 2 ? step : step / 2); x < size; x += step)
      if (data[(Math.floor(y) * size + Math.floor(x)) * 4 + 3] > 128) points.push([x / size, y / size]);
  return points.sort((a, b) => a[0] - b[0]);
}
