import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  Scene,
  Shape,
  Vector2,
  WebGLRenderer,
  type Material,
} from 'three'
import business from '../config/business'
import { LOGO_B, LOGO_C, LOGO_H, LOGO_W } from '../components/ui/logoParts'
import { lightStudio, svgShapes } from './sceneKit'

/**
 * A film camera modelled here (no 3D file to download). The scroll position plays the film:
 *   0 → .50   the parts fly in and lock together
 *   .50 → .70 the camera turns its lens to the visitor
 *   .70 → .90 the iris opens and we go through the lens, into gold light
 *   .90 → 1   the light goes down to the background of the next section
 * The lens looks towards +z.
 */
const NEXT_SECTION = '#1e2028'
const IRIS_Z = 0.95
const IRIS_R = 0.45

interface Options {
  lines: number
  onStep: (step: number) => void
  onLost: () => void
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))
/** Progress of p between a and b, eased at both ends. */
const ramp = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export function mountCinema(section: HTMLElement, stage: HTMLElement, { lines, onStep, onLost }: Options): () => void {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  stage.prepend(canvas)

  const scene = new Scene()
  lightStudio(renderer, scene, 0.6)
  const key = new DirectionalLight(0xfff0d8, 2.4)
  key.position.set(-3, 5, 6)
  const rim = new DirectionalLight(0xf2b632, 2.2)
  rim.position.set(4, 2, -5)
  scene.add(key, rim)

  const { theme } = business
  const dark = new MeshStandardMaterial({ color: '#3a3d4a', metalness: 0.55, roughness: 0.42, side: DoubleSide })
  const black = new MeshStandardMaterial({ color: '#17181e', metalness: 0.4, roughness: 0.5, side: DoubleSide })
  const gold = new MeshStandardMaterial({ color: theme.primary, metalness: 0.35, roughness: 0.32, side: DoubleSide })
  const copper = new MeshStandardMaterial({ color: theme.rose, metalness: 0.7, roughness: 0.32, side: DoubleSide })
  const rec = new MeshBasicMaterial({ color: '#ff3b30' })
  const light = new MeshBasicMaterial({ color: theme.primary })
  const goldLight = new Color(theme.primary)
  const night = new Color(NEXT_SECTION)

  // ── Parts ──
  const rig = new Group()
  scene.add(rig)
  const parts: { group: Group; from: [number, number, number]; spin: [number, number, number]; at: number }[] = []
  /** A part that flies in from `from` with a rotation `spin`, starting at progress `at`. */
  const part = (at: number, from: [number, number, number], spin: [number, number, number]) => {
    const group = new Group()
    rig.add(group)
    parts.push({ group, from, spin, at })
    return group
  }
  const add = (to: Group, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    to.add(mesh)
    return mesh
  }
  const rounded = (w: number, h: number, d: number, r = 0.08) => {
    const [x, y] = [w / 2, h / 2]
    const s = new Shape()
    s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
    s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y)
    const g = new ExtrudeGeometry(s, { depth: d - 0.06, bevelSize: 0.03, bevelOffset: -0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 5 })
    return g.translate(0, 0, -d / 2 + 0.03)
  }
  /** Hollow tube around the lens axis. */
  const tube = (r0: number, r1: number, z0: number, z1: number) =>
    new LatheGeometry([[r0, z0], [r1, z0], [r1, z1], [r0, z1], [r0, z0]].map(([r, z]) => new Vector2(r, z)), 56).rotateX(Math.PI / 2)
  const rod = (r: number, length: number) => new CylinderGeometry(r, r, length, 28)

  // Body, with the CB emblem on both sides.
  const body = part(0, [0, -0.2, -0.6], [0, 0.5, 0])
  add(body, rounded(0.96, 1.16, 1.9), dark, 0, 0, -0.62)
  add(body, rounded(1.02, 0.12, 1.94, 0.04), black, 0, -0.42, -0.62)
  const emblem = new ExtrudeGeometry(svgShapes(LOGO_B, LOGO_C), { depth: 50, bevelEnabled: false, curveSegments: 14 })
  emblem.translate(-LOGO_W / 2, -LOGO_H / 2, 0).scale(0.00108, -0.00108, 0.001)
  const emblemMaterial = [gold, copper]
  for (const side of [1, -1]) {
    const mesh = new Mesh(emblem, emblemMaterial)
    mesh.position.set(side * 0.47, 0.08, -0.62)
    mesh.rotation.y = (side * Math.PI) / 2
    body.add(mesh)
  }

  // Reels, their film, and the holes seen through them.
  const reelShape = new Shape().absarc(0, 0, 0.6, 0, Math.PI * 2, false)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    reelShape.holes.push(new Path().absarc(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.145, 0, Math.PI * 2, true))
  }
  const flange = new ExtrudeGeometry(reelShape, { depth: 0.035, bevelEnabled: false, curveSegments: 36 }).rotateY(Math.PI / 2)
  const wheels: Group[] = []
  const reel = (at: number, z: number, from: [number, number, number]) => {
    const wheel = new Group()
    wheel.position.set(0, 1.2, z)
    add(wheel, flange, gold, 0.12)
    add(wheel, flange, gold, -0.155)
    add(wheel, rod(0.5, 0.2).rotateZ(Math.PI / 2), black)
    add(wheel, rod(0.09, 0.42).rotateZ(Math.PI / 2), copper)
    part(at, from, [2.5, 0, 1.2]).add(wheel)
    wheels.push(wheel)
  }
  reel(0.1, 0, [1.3, 1.7, 1.2])
  reel(0.15, -1.3, [-1.4, 1.5, -1])

  // Lens: mount, focus rings, front ring. All hollow, the last shot goes through them.
  const mount = part(0.18, [-0.9, -1.1, 1.4], [0, 0, 2])
  add(mount, tube(0.45, 0.56, 0.3, 0.42), copper)
  add(mount, tube(0.45, 0.5, 0.42, 0.72), black)
  const focus = part(0.23, [0.9, -0.5, 2], [0, 0, -3])
  add(focus, tube(0.45, 0.56, 0.72, 1.12), dark)
  const tooth = new BoxGeometry(0.03, 0.03, 0.26)
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2
    add(focus, tooth, black, Math.cos(a) * 0.565, Math.sin(a) * 0.565, 0.92).rotation.z = a
  }
  const front = part(0.28, [-0.7, 0.7, 2.6], [0, 0, 3])
  add(front, tube(0.46, 0.61, 1.12, 1.26), gold)

  // Iris: eight blades. The inner octagon opens and turns; the outer edge stays under the ring.
  const BLADES = 8
  const irisGeometry = new BufferGeometry()
  const irisPoints = new BufferAttribute(new Float32Array(BLADES * 4 * 3), 3)
  const irisColors: number[] = []
  const irisIndex: number[] = []
  for (let i = 0; i < BLADES; i++) {
    for (const c of ['#0d0e12', '#4a4d5c', '#2c2e39', '#1b1c23']) irisColors.push(...new Color(c).toArray())
    irisIndex.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  }
  irisGeometry.setAttribute('position', irisPoints)
  irisGeometry.setAttribute('color', new BufferAttribute(new Float32Array(irisColors), 3))
  irisGeometry.setIndex(irisIndex)
  const irisMaterial = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })
  const iris = add(focus, irisGeometry, irisMaterial, 0, 0, IRIS_Z)
  iris.frustumCulled = false
  const setIris = (open: number) => {
    const r = mix(0.05, IRIS_R + 0.03, open)
    const turn = open * 1.1
    for (let i = 0; i < BLADES; i++) {
      const a0 = (i / BLADES) * Math.PI * 2
      const a1 = ((i + 1) / BLADES) * Math.PI * 2
      const R = IRIS_R + 0.05
      irisPoints.setXYZ(i * 4, Math.cos(a0 + turn) * r, Math.sin(a0 + turn) * r, 0)
      irisPoints.setXYZ(i * 4 + 1, Math.cos(a1 + turn) * r, Math.sin(a1 + turn) * r, 0)
      irisPoints.setXYZ(i * 4 + 2, Math.cos(a1 + 0.9) * R, Math.sin(a1 + 0.9) * R, 0)
      irisPoints.setXYZ(i * 4 + 3, Math.cos(a0 + 0.9) * R, Math.sin(a0 + 0.9) * R, 0)
    }
    irisPoints.needsUpdate = true
  }
  add(focus, new CircleGeometry(IRIS_R + 0.04, 48), light, 0, 0, 0.74)

  // Matte box with its flag.
  const matte = part(0.33, [1.1, 1, 2.6], [0.8, 1.4, 0])
  const frame = new Shape().moveTo(-0.86, -0.68).lineTo(0.86, -0.68).lineTo(0.86, 0.68).lineTo(-0.86, 0.68).closePath()
  frame.holes.push(new Path().moveTo(-0.76, -0.58).lineTo(-0.76, 0.58).lineTo(0.76, 0.58).lineTo(0.76, -0.58).closePath())
  add(matte, new ExtrudeGeometry(frame, { depth: 0.34, bevelEnabled: false }), black, 0, 0, 1.2)
  add(matte, new BoxGeometry(1.7, 0.03, 0.62), black, 0, 0.84, 1.78).rotation.x = -0.5
  add(matte, tube(0.6, 0.72, 1.18, 1.22), dark)

  // Rods, viewfinder, knobs, REC light.
  const rods = part(0.13, [0, -1.5, 0.8], [0.4, 0.8, 0])
  for (const x of [-0.28, 0.28]) add(rods, rod(0.045, 2.9).rotateX(Math.PI / 2), copper, x, -0.72, 0.05)
  add(rods, rounded(0.9, 0.14, 0.7, 0.04), black, 0, -0.66, -0.6)
  const finder = part(0.26, [-1.7, 0.5, -1], [0, 1.8, 1])
  add(finder, rounded(0.24, 0.26, 0.9, 0.05), dark, -0.66, 0.42, -1.0)
  add(finder, rod(0.15, 0.3).rotateX(Math.PI / 2), black, -0.66, 0.42, -1.58)
  add(finder, rod(0.05, 0.3).rotateZ(Math.PI / 2), copper, -0.5, 0.42, -0.8)
  const knobs = part(0.36, [1.7, -0.6, 0.2], [2, 0, 0])
  for (const [y, z, r] of [[-0.3, -1.3, 0.11], [-0.3, 0.02, 0.08]]) add(knobs, rod(r, 0.12).rotateZ(Math.PI / 2), gold, 0.52, y, z)
  const recLight = add(knobs, new CylinderGeometry(0.045, 0.045, 0.03, 20).rotateX(Math.PI / 2), rec, 0.34, 0.46, 0.35)

  // The gold ribbon of the card holds the camera.
  const ribbon = part(0, [0, 3, 0], [0, 0, 0])
  add(ribbon, new BoxGeometry(0.2, 7, 0.05), gold, 0, 4, -0.65)

  // ── Framing ──
  const camera = new PerspectiveCamera(35, 1, 0.03, 60)
  let distance = 8
  let lift = 0
  const layout = () => {
    const { clientWidth: w, clientHeight: h } = stage
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    distance = Math.max(7.6, 6 / camera.aspect)
    // The words sit at the bottom: the camera is framed above them.
    lift = -distance * 0.085
    camera.updateProjectionMatrix()
  }
  layout()

  let progress = -1
  let step = -2
  let time = 0
  const goal = () => {
    const box = section.getBoundingClientRect()
    return clamp(-box.top / Math.max(1, box.height - stage.clientHeight))
  }

  const pose = (p: number) => {
    for (const { group, from, spin, at } of parts) {
      const t = clamp((p - at) / 0.17)
      // Slight overshoot: the part locks into place.
      const away = t >= 1 ? 0 : 1 - (1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2)
      const float = Math.sin(time * 0.9 + at * 40) * 0.05 * (1 - t)
      group.position.set(from[0] * away * 0.8, from[1] * away * 0.8 + float, from[2] * away * 0.6)
      group.rotation.set(spin[0] * away, spin[1] * away, spin[2] * away)
    }
    const face = ramp(p, 0.52, 0.7)
    const dive = ramp(p, 0.7, 0.9)
    rig.rotation.y = mix(mix(-2.5, -0.85, ramp(p, 0, 0.52)), 0, face)
    // Seen from the side, the matte box comes forward: keep the whole camera centred.
    rig.position.x = 0.22 * (1 - face)
    rig.rotation.x = mix(0.16, 0, face)
    rig.rotation.z = Math.sin(time * 0.8) * 0.012 * (1 - face)
    wheels.forEach((w) => (w.rotation.x = p * 14 + time * 0.5))
    setIris(ramp(p, 0.66, 0.84))

    // Geometric dolly: constant feeling of speed all the way into the lens.
    const start = distance
    const end = IRIS_Z + 0.02
    camera.position.set(0, mix(lift + 0.35, 0, ramp(p, 0.6, 0.78)), end + (start - end) * 0.006 ** dive)
    light.color.copy(goldLight).lerp(night, ramp(p, 0.93, 0.995))
    recLight.visible = p > 0.5 && time % 1.2 < 0.75

    stage.style.setProperty('--text', String(1 - ramp(p, 0.56, 0.66)))
    stage.style.setProperty('--cue', String(ramp(p, 0.83, 0.87) * (1 - ramp(p, 0.93, 0.97))))
    const next = Math.min(lines, Math.floor((p - 0.06) / (0.4 / lines)))
    if (next !== step) onStep((step = next))
  }

  // ── Loop: only while on screen ──
  let last = 0
  const tick = (now: number) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    time += dt
    const target = goal()
    // Light damping: wheel notches and thumb flicks become a camera move.
    progress = progress < 0 || Math.abs(target - progress) < 0.0004 ? target : progress + (target - progress) * (1 - Math.exp(-dt * 9))
    pose(progress)
    renderer.render(scene, camera)
  }
  pose(goal())
  renderer.compile(scene, camera)
  const io = new IntersectionObserver(([e]) => {
    last = 0
    if (!e.isIntersecting) progress = -1
    renderer.setAnimationLoop(e.isIntersecting ? tick : null)
  })
  io.observe(section)
  const ro = new ResizeObserver(layout)
  ro.observe(stage)
  const lost = () => {
    renderer.setAnimationLoop(null)
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  return () => {
    io.disconnect()
    ro.disconnect()
    canvas.removeEventListener('webglcontextlost', lost)
    renderer.setAnimationLoop(null)
    scene.traverse((o) => o instanceof Mesh && o.geometry.dispose())
    for (const m of [dark, black, gold, copper, rec, light, irisMaterial]) m.dispose()
    scene.environment?.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
