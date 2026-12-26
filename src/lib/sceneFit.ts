/** Page positions in CSS pixels, counted from the top left of the section. */
export interface Block {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SceneSpace {
  width: number;
  /** Height of the part of the section that fills the first screen. */
  height: number;
  wordCentre: number;
  /** The scene may start here. Only the bottom of the letters lies below it. */
  wordLine: number;
  /** Text and buttons the scene must not touch. */
  blocks: readonly Block[];
}

/** How far a scene reaches, in its own units. */
export interface SceneBox {
  width: number;
  top: number;
  bottom: number;
}

export interface SceneFit {
  /** Where the origin of the scene goes, in pixels. */
  x: number;
  y: number;
  pixelsPerUnit: number;
  /** False when the scene sits above the blocks, so they would scroll over it. */
  isBeside: boolean;
}

const sideMargin = 12;
const blockGap = 14;
const bottomMargin = 20;
const smallestScale = 8;

interface Room {
  halfWidth: number;
  bottom: number;
  isBeside: boolean;
}

/** The space above every block, over the full width. */
function roomAbove({ width, height, wordCentre, blocks }: SceneSpace): Room {
  const lowest = Math.min(height - bottomMargin, ...blocks.map((block) => block.top - blockGap));
  return { halfWidth: Math.min(wordCentre, width - wordCentre) - sideMargin, bottom: lowest, isBeside: false };
}

/** The column between the blocks, down to the bottom of the screen. */
function roomBeside({ width, height, wordCentre, blocks }: SceneSpace): Room {
  const reach = blocks.map(({ left, right }) => {
    if (left > wordCentre) return left - wordCentre;
    return right < wordCentre ? wordCentre - right : 0;
  });
  return {
    halfWidth: Math.min(wordCentre - sideMargin, width - wordCentre - sideMargin, ...reach.map((x) => x - blockGap)),
    bottom: height - bottomMargin,
    isBeside: true,
  };
}

/** Finds the room where the scene can be biggest and centres it there. */
export function fitScene(space: SceneSpace, box: SceneBox, largestScale: number): SceneFit {
  const boxHeight = box.top - box.bottom;
  const measure = (room: Room) => {
    const scale = Math.min(
      (room.halfWidth * 2) / box.width,
      (room.bottom - space.wordLine) / boxHeight,
      largestScale,
    );
    return { ...room, scale: Math.max(scale, smallestScale) };
  };
  const above = measure(roomAbove(space));
  const beside = measure(roomBeside(space));
  const { scale, bottom, isBeside } = beside.scale > above.scale ? beside : above;
  const middle = (space.wordLine + bottom) / 2;
  return {
    x: space.wordCentre,
    y: middle + ((box.top + box.bottom) / 2) * scale,
    pixelsPerUnit: scale,
    isBeside,
  };
}
