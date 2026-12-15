// 4 columns, 3 rows. Request only after a fighter mounts.
let atlas: HTMLImageElement | undefined;
export function classicAtlas() {
  if (!atlas) {
    atlas = new Image();
    atlas.src = "/game/classic-poses-v2.webp";
  }
  return atlas;
}
export function drawClassic(ctx: CanvasRenderingContext2D, image: HTMLImageElement,
  row: number, column: number, width: number, height: number, scale: number, anchor: number) {
  const cell = image.naturalWidth / 4;
  const size = height * scale;
  ctx.drawImage(image, column * cell, row * cell, cell, cell,
    width / 2 - anchor * size, height - size, size, size);
}
