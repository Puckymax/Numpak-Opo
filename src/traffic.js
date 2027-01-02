import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Solid finishes share a vertex-coloured buffer. Glass and working stop lamps
// retain their own materials. Reuse each model across its colour variant.
const finish = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.21 })
const cache = new Map()
function pack(group, glass, brake, enamel) {
  const byMaterial = new Map()
  for (const mesh of group.children.slice()) {
    if (mesh.material.transparent) continue
    const material = [glass, brake, enamel].includes(mesh.material) ? mesh.material : finish
    if (!byMaterial.has(material)) byMaterial.set(material, [])
    mesh.updateMatrix()
    const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
    if (material === finish) {
      const rgb = new Float32Array(geo.attributes.position.count * 3)
      for (let k = 0; k < rgb.length; k += 3) mesh.material.color.toArray(rgb, k)
      geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
    }
    byMaterial.get(material).push(geo.applyMatrix4(mesh.matrix))
    group.remove(mesh)
  }
  for (const [mat, list] of byMaterial) {
    const mesh = new T.Mesh(mergeGeometries(list), mat)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
}

const alloy = 0xb4babb,
  black = 0x171b21,
  amber = 0xff9221,
  ivory = 0xf5f5ed
export function trafficDetail(g, bike, color, brake, { rod, box, windowMat, paint }, buildBody) {
  const key = Number(bike) + ':' + color
  let model = cache.get(key)
  if (!model) {
    buildBody()
    const trim = new T.Group()
    const courier = color === 0xa8292b || color === 0x313d46
    if (bike) {
      for (const s of [-1, 1]) {
        // Handlebar mirrors, gloves, trainers, jacket seams and reflective bands.
        rod(trim, black, [s * 0.262, 1.025, -0.423], [s * 0.389, 1.235, -0.465], 0.014, 5)
        box(trim, black, s * 0.391, 1.252, -0.464, 0.139, 0.096, 0.043)
        box(trim, alloy, s * 0.391, 1.252, -0.438, 0.115, 0.071, 0.014)
        rod(trim, black, [s * 0.332, 1.025, -0.44], [s * 0.32, 1.039, -0.356], 0.058, 7)
        box(trim, black, s * 0.218, 0.291, -0.157, 0.14, 0.104, 0.276)
        box(trim, ivory, s * 0.218, 0.229, -0.157, 0.145, 0.028, 0.273)
        rod(trim, ivory, [s * 0.237, 1.222, -0.075], [s * 0.246, 1.194, -0.091], 0.087, 8)
        box(trim, amber, s * 0.145, 0.725, 0.77, 0.051, 0.068, 0.029)
        if (courier) {
          box(trim, black, s * 0.199, 1.106, 0.761, 0.031, 0.443, 0.017)
          box(trim, alloy, s * 0.199, 1.059, 0.777, 0.049, 0.059, 0.022)
        }
      }
      rod(trim, black, [0.15, 0.305, 0.136], [0.16, 0.415, 0.787], 0.072, 10)
      rod(trim, alloy, [0.16, 0.4, 0.699], [0.16, 0.42, 0.799], 0.077, 10)
      box(trim, ivory, 0, 0.566, 0.85, 0.184, 0.037, 0.006)
    } else {
      for (const s of [-1, 1]) {
        // Painted pillars, chrome sill, door seams and indicators.
        const side = (y, z, h, w, c, x = 0.939) => box(trim, c, s * x, y, z, 0.023, h, w)
        side(1.182, 0.134, 0.496, 0.112, black, 0.844)
        side(0.972, 0.065, 0.03, 2.395, alloy, 0.864)
        side(0.349, 0.002, 0.061, 2.12, black)
        for (const z of [-0.252, 0.839]) side(0.871, z, 0.034, 0.208, alloy, 0.932)
        for (const z of [-1.068, 0.132, 1.025]) side(0.603, z, 0.493, 0.012, 0x414449, 0.931)
        for (const z of [-1.34, 1.34]) {
          rod(trim, alloy, [s * 0.966, 0.355, z], [s * 0.977, 0.355, z], 0.244, 18)
          rod(trim, black, [s * 0.978, 0.355, z], [s * 0.982, 0.355, z], 0.196, 16)
          // A machined disc and coloured caliper behind the spokes.
          rod(trim, 0x899193, [s * 0.982, 0.355, z], [s * 0.985, 0.355, z], 0.163, 14)
          box(trim, 0x96291d, s * 0.987, 0.365, z - 0.129, 0.012, 0.116, 0.053)
          for (let j = 0; j < 6; j++) {
            const t = (Math.PI * j) / 3
            rod(
              trim,
              alloy,
              [s * 0.99, 0.355, z],
              [s * 0.99, 0.355 + Math.sin(t) * 0.217, z + Math.cos(t) * 0.217],
              0.027,
              5,
            )
          }
        }
        for (const u of [0.57, 0.72])
          rod(trim, 0xbdced5, [s * u, 0.65, -2.16], [s * u, 0.65, -2.172], 0.061, 10)
        box(trim, ivory, s * 0.65, 0.724, -2.164, 0.35, 0.019, 0.013)
        box(trim, amber, s * 0.837, 0.645, -2.166, 0.064, 0.124, 0.014)
        box(trim, amber, s * 0.828, 0.774, 2.201, 0.075, 0.09, 0.023)
        box(trim, ivory, s * 0.51, 0.774, 2.2, 0.092, 0.057, 0.019)
        box(trim, 0xc32218, s * 0.731, 0.312, 2.146, 0.227, 0.048, 0.02)
        box(trim, alloy, s * 0.482, 1.49, 0.07, 0.043, 0.047, 1.951)
        for (const y of [0.476, 0.548, 0.62]) box(trim, alloy, s * 0.2, y, -2.153, 0.386, 0.016, 0.019)
      }
      rod(trim, black, [-0.29, 1.007, 1.302], [0.382, 1.083, 1.302], 0.019, 5)
      box(trim, alloy, 0, 0.922, 2.124, 1.347, 0.023, 0.023)
      box(trim, black, 0, 0.528, 2.178, 0.353, 0.051, 0.009)
      rod(trim, alloy, [0.62, 0.176, 2], [0.62, 0.176, 2.17], 0.049, 10)
    }
    pack(trim, windowMat, brake)
    const far = new T.Group()
    // The tiny silhouette beyond a block needs neither wheel spokes nor mirrors.
    if (bike) {
      box(far, color, 0, 0.619, 0, 0.412, 0.472, 1.39)
      box(far, courier ? 0x129361 : color, 0, 1.134, 0.055, 0.445, 0.687, 0.352)
      box(far, black, 0, 1.645, -0.037, 0.317, 0.361, 0.337)
      for (const d of [-1, 1]) box(far, black, 0, 0.286, d * 0.612, 0.172, 0.54, 0.443)
      box(far, brake, 0, 0.721, 0.719, 0.277, 0.112, 0.04)
    } else {
      box(far, color, 0, 0.568, 0, 1.87, 0.755, 4.28)
      box(far, 0x253542, 0, 1.164, 0.06, 1.644, 0.545, 2.438)
      box(far, color, 0, 1.447, 0.05, 1.56, 0.044, 2.26)
      for (const s of [-1, 1]) {
        box(far, brake, 0.66 * s, 0.771, 2.154, 0.46, 0.146, 0.047)
        box(far, ivory, 0.66 * s, 0.66, -2.154, 0.46, 0.163, 0.05)
        box(far, black, 0, 0.258, s * 1.34, 1.89, 0.466, 0.539)
      }
    }
    pack(far, windowMat, brake)
    pack(g, windowMat, brake, bike ? null : paint)
    const body = new T.Group()
    body.add(...g.children.filter((m) => !m.material.transparent))
    model = { body, trim, far, brake }
    cache.set(key, model)
  }
  const lod = new T.LOD()
  const near = model.body.clone()
  near.add(model.trim.clone())
  lod.addLevel(near, 0)
  lod.addLevel(model.body.clone(), 32, 0.1)
  lod.addLevel(model.far.clone(), 64, 0.1)
  lod.traverse((o) => {
    if (o.material === model.brake) o.material = brake
  })
  g.add(lod)
}
