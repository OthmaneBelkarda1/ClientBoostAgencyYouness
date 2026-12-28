import {
  AmbientLight,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import business from '../config/business'
import { LOGO_C, LOGO_W, STEM, logoBWithStem } from '../components/ui/logoParts'

/**
 * The emblem in 3D, hung from the top of the box: a pendulum (swing) on a ribbon that twists (turn).
 * One world unit is one CSS pixel at z = 0, so the 3D logo lands exactly on the SVG it replaces.
 */
const CAMERA_Z = 1100
const DEPTH = 72
const BEVEL = 7
const UP = 2200
const AXIS = (STEM.x0 + STEM.x1) / 2
const TURN = Math.PI * 2

interface Callbacks {
  onReady: () => void
  onLost: () => void
  onTouch: () => void
}

export function mountLogo(box: HTMLElement, svg: SVGSVGElement, { onReady, onLost, onTouch }: Callbacks): () => void {
  const canvas = document.createElement('canvas')
  canvas.className = 'hl-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  // Throws without WebGL: the caller keeps the SVG.
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  box.append(canvas)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  scene.environmentIntensity = 0.55
  room.dispose()
  pmrem.dispose()
  scene.add(new AmbientLight(0xffffff, 0.55))
  const key = new DirectionalLight(0xfff0d8, 1.75)
  key.position.set(-300, 420, 900)
  scene.add(key)

  // Gold faces, copper edges: the two logo colours of the printed card.
  const face = new MeshPhysicalMaterial({ color: new Color(business.theme.primary), metalness: 0.25, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.25 })
  const edge = new MeshPhysicalMaterial({ color: new Color(business.theme.rose), metalness: 0.6, roughness: 0.34 })

  const paths = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${logoBWithStem(UP)}"/><path d="${LOGO_C}"/></svg>`).paths
  const emblem = new Group()
  for (const path of paths)
    for (const shape of path.toShapes()) {
      const geometry = new ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelSize: BEVEL, bevelOffset: -BEVEL, bevelThickness: BEVEL, bevelSegments: 3, curveSegments: 40 })
      // Centre on the ribbon axis and on the thickness.
      geometry.translate(-AXIS, 0, -DEPTH / 2)
      emblem.add(new Mesh(geometry, [face, edge]))
    }
  // SVG y goes down: turn by 180° around x rather than mirror, to keep the faces outwards.
  emblem.rotation.x = Math.PI
  const twist = new Group()
  twist.add(emblem)
  const pivot = new Group()
  pivot.add(twist)
  scene.add(pivot)

  const camera = new PerspectiveCamera(30, 1, 100, 3000)
  camera.position.z = CAMERA_Z

  const layout = () => {
    const b = box.getBoundingClientRect()
    const s = svg.getBoundingClientRect()
    const k = s.width / LOGO_W
    renderer.setSize(b.width, b.height, false)
    camera.aspect = b.width / b.height
    camera.fov = (2 * Math.atan(b.height / 2 / CAMERA_Z) * 180) / Math.PI
    camera.updateProjectionMatrix()
    emblem.scale.setScalar(k)
    pivot.position.set(s.left - b.left + AXIS * k - b.width / 2, b.height / 2, -(DEPTH / 2 + BEVEL) * k)
    emblem.position.y = -(s.top - b.top)
  }
  layout()

  // ── Movement ──
  let swing = 0
  let swingV = 0.55
  let turn = 0
  let turnV = 7.4 // one full turn on arrival, to show that it is an object
  let tilt = 0
  let time = 0
  let drag: { id: number; x: number; t: number } | null = null

  const step = (dt: number) => {
    time += dt
    const rest = tilt + Math.sin(time * 0.9) * 0.012
    swingV += (-(swing - rest) * 11 - swingV * 0.75) * dt
    swing += swingV * dt
    if (!drag) {
      // The ribbon untwists towards the nearest front view, with a light breath at rest.
      const front = Math.round((turn + turnV * 0.35) / TURN) * TURN + Math.sin(time * 0.6) * 0.17
      const fast = Math.abs(turnV) > 5
      turnV += ((front - turn) * (fast ? 0 : 7) - turnV * (fast ? 0.7 : 2.4)) * dt
      turn += turnV * dt
    }
    swing = Math.max(-0.4, Math.min(0.4, swing))
    pivot.rotation.z = swing
    twist.rotation.y = turn
  }

  const down = (e: PointerEvent) => {
    drag = { id: e.pointerId, x: e.clientX, t: e.timeStamp }
    canvas.setPointerCapture(e.pointerId)
    turnV = 0
    onTouch()
  }
  const move = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x
    const dt = Math.max(8, e.timeStamp - drag.t) / 1000
    turn += dx * 0.014
    turnV = Math.max(-16, Math.min(16, turnV * 0.4 + ((dx * 0.014) / dt) * 0.6))
    swingV += dx * 0.006
    drag.x = e.clientX
    drag.t = e.timeStamp
  }
  const up = () => {
    drag = null
  }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  // Android: the logo stays plumb when the phone leans. iOS would ask for a permission: not worth a dialog.
  const lean = (e: DeviceOrientationEvent) => {
    if (e.gamma != null && Math.abs(e.gamma) < 80) tilt = Math.max(-0.22, Math.min(0.22, (-e.gamma * Math.PI) / 180 / 2.5))
  }
  const asks = typeof (window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined)?.requestPermission === 'function'
  if (!asks) window.addEventListener('deviceorientation', lean)

  // ── Loop: only while on screen ──
  let last = 0
  let ready = false
  const frame = (now: number) => {
    let dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    if (ready) for (; dt > 0; dt -= 1 / 120) step(Math.min(dt, 1 / 120))
    renderer.render(scene, camera)
    if (!ready) {
      ready = true
      onReady()
    }
  }
  const io = new IntersectionObserver(([e]) => {
    last = 0
    renderer.setAnimationLoop(e.isIntersecting ? frame : null)
  })
  io.observe(box)
  const ro = new ResizeObserver(layout)
  ro.observe(box)
  const lost = () => {
    renderer.setAnimationLoop(null)
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  return () => {
    io.disconnect()
    ro.disconnect()
    window.removeEventListener('deviceorientation', lean)
    canvas.removeEventListener('webglcontextlost', lost)
    renderer.setAnimationLoop(null)
    emblem.traverse((o) => o instanceof Mesh && o.geometry.dispose())
    face.dispose()
    edge.dispose()
    scene.environment?.dispose()
    renderer.dispose()
    canvas.remove()
  }
}
