import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { wallLength, wallOutward } from '../geometry'
import type { Wall, WallPhoto } from '../types'

type P = [number, number]

/** Homografia z kwadratu jednostkowego (0,0)(1,0)(1,1)(0,1) na czworokąt `q` – wg Heckberta. */
function squareToQuad(q: [P, P, P, P]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const sx = x0 - x1 + x2 - x3
  const sy = y0 - y1 + y2 - y3
  let g = 0
  let h = 0
  if (Math.abs(sx) > 1e-9 || Math.abs(sy) > 1e-9) {
    const dx1 = x1 - x2
    const dx2 = x3 - x2
    const dy1 = y1 - y2
    const dy2 = y3 - y2
    const den = dx1 * dy2 - dx2 * dy1
    g = (sx * dy2 - dx2 * sy) / den
    h = (dx1 * sy - sx * dy1) / den
  }
  const a = x1 - x0 + g * x1
  const b = x3 - x0 + h * x3
  const d = y1 - y0 + g * y1
  const e = y3 - y0 + h * y3
  return (u: number, v: number): P => {
    const w = g * u + h * v + 1
    return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]
  }
}

const textures = new Map<string, THREE.Texture>()
function photoTexture(src: string) {
  let t = textures.get(src)
  if (!t) {
    t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${src}`)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    textures.set(src, t)
  }
  return t
}

const SEGMENTS = 32
/** Odsunięcie zdjęcia przed lico – tylko żeby nie migotało razem ze ścianą. */
const LIFT = 0.1

/**
 * Zdjęcie surowej ściany na licu: siatka gęsta na tyle, że liniowe UV na trójkątach daje praktycznie dokładną perspektywę.
 * Widać tylko część zdjęcia, która wypada na licu (od podłogi do sufitu, od początku do końca ściany).
 */
export function WallPhoto3D({ wall, photo, ceiling }: { wall: Wall; photo: WallPhoto; ceiling: number }) {
  const geometry = useMemo(() => {
    const len = wallLength(wall) || 1
    const d = { x: (wall.x2 - wall.x1) / len, y: (wall.y2 - wall.y1) / len }
    const n = wallOutward(wall)
    const [a0, a1] = photo.along
    const [h0, h1] = photo.height
    const u0 = Math.max(0, a0)
    const u1 = Math.min(len, a1)
    const v0 = Math.max(0, h0)
    const v1 = Math.min(ceiling, h1)
    const [W, H] = photo.size
    const map = squareToQuad(photo.corners)
    const pos: number[] = []
    const uv: number[] = []
    for (let j = 0; j <= SEGMENTS; j++) {
      const hgt = v0 + ((v1 - v0) * j) / SEGMENTS
      for (let i = 0; i <= SEGMENTS; i++) {
        const u = u0 + ((u1 - u0) * i) / SEGMENTS
        pos.push(wall.x1 + d.x * u - n.x * LIFT, hgt, wall.y1 + d.y * u - n.y * LIFT)
        // (0,0) = lewy górny narożnik na zdjęciu, oś v w dół zdjęcia
        const [px, py] = map((u - a0) / (a1 - a0), (h1 - hgt) / (h1 - h0))
        uv.push(px / W, 1 - py / H)
      }
    }
    const index: number[] = []
    const row = SEGMENTS + 1
    for (let j = 0; j < SEGMENTS; j++)
      for (let i = 0; i < SEGMENTS; i++) {
        const k = j * row + i
        index.push(k, k + 1, k + row, k + 1, k + row + 1, k + row)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(index)
    return g
  }, [wall, photo, ceiling])
  useEffect(() => () => geometry.dispose(), [geometry])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ map: photoTexture(photo.src), side: THREE.DoubleSide, toneMapped: false }), [photo.src])
  useEffect(() => () => material.dispose(), [material])
  return <mesh geometry={geometry} material={material} />
}
