// The three plates, looked up by the id used in config.js.
import * as harbor from './harbor.js';
import * as glasshouse from './glasshouse.js';
import * as observatory from './observatory.js';

const SCENES = { harbor, glasshouse, observatory };

export function getScene(id) {
  const scene = SCENES[id];
  if (scene === undefined) throw new Error(`Unknown plate scene: ${id}`);
  return scene;
}
