export const sceneCamera = { position: [0, 2.6, 9], fov: 35 } as const;

const [, height, distance] = sceneCamera.position;

/** The camera looks down a little. Leaning back by the same angle keeps flat things square to it. */
export const faceCamera = -Math.atan(height / distance);
