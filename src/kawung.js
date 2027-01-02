import * as T from 'three'

// One seamless cotton print for nearby shirts. UVs wrap around the body,
// with a narrower collar and a straight hem.
export function kawungShirts() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#544346'
  ctx.fillRect(0, 0, 128, 128)
  for (const [x, y] of [
    [0, 0],
    [0, 128],
    [128, 0],
    [128, 128],
    [64, 64],
  ]) {
    ctx.save()
    ctx.translate(x, y)
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2)
      ctx.fillStyle = '#ffdf9e'
      ctx.beginPath()
      ctx.ellipse(32, 0, 29, 14, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#715653'
      ctx.beginPath()
      ctx.ellipse(32, 0, 23, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff1c5'
      for (const d of [20, 32, 44]) {
        ctx.beginPath()
        ctx.arc(d, 0, 3.8, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(7, 3.5)
  const outline = [
    [0.93, -0.09],
    [1, -0.056],
    [0.89, 0.159],
    [1, 0.386],
    [0.91, 0.467],
    [0.43, 0.527],
  ]
  const geo = new T.LatheGeometry(
    outline.map((p) => new T.Vector2(...p)),
    12,
  )
  const uv = geo.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setY(i, (geo.attributes.position.getY(i) + 0.09) / 0.617)
  return new T.InstancedMesh(geo, new T.MeshLambertMaterial({ map }), 80)
}
