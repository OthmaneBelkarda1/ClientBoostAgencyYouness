import { PMREMGenerator, WebGLRenderer, type Scene, type Shape } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'

/** Shared by the two 3D scenes (logoScene.ts, cinemaScene.ts), so three.js is downloaded once. */

/** Soft studio reflections, generated on the device: no image to download. */
export function lightStudio(renderer: WebGLRenderer, scene: Scene, intensity: number) {
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  scene.environmentIntensity = intensity
  room.dispose()
  pmrem.dispose()
}

export const svgShapes = (...paths: string[]): Shape[] =>
  new SVGLoader()
    .parse(`<svg xmlns="http://www.w3.org/2000/svg">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`)
    .paths.flatMap((path) => path.toShapes())
