'use client'
import { useEffect, useRef } from 'react'
import { currentSceneState, type SceneState } from '@/lib/scene-state'

/*
  The page background: a wormhole seen from outside. It is a sphere that bends the starlight
  around it and shows another galaxy inside.

  Two passes keep it cheap:
    1. BAKE  both skies (nebulae) are painted once into a texture.
    2. VIEW  every frame only bends the view direction, reads that texture and adds crisp stars.
*/

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const NOISE = `
float hash(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
vec3 hash3(vec3 p){ return vec3(hash(p), hash(p + 17.3), hash(p + 41.7)); }
`

// left half: our side, dark and blue. right half: the far side, a bright gold galaxy.
const BAKE = `#version 300 es
precision highp float;
uniform vec2 res; out vec4 o;
${NOISE}
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++){ s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  bool far = uv.x > .5;
  float lon = fract(uv.x * 2.) * 6.2831853 - 3.1415927, lat = (uv.y - .5) * 3.1415927;
  vec3 d = vec3(cos(lat) * sin(lon), sin(lat), -cos(lat) * cos(lon));
  vec3 c;
  if (!far) {
    float n = fbm(d * 2.2 + 3.), m = fbm(d * 4.5 + 11.);
    c = vec3(.012, .02, .042) + vec3(.05, .10, .20) * pow(smoothstep(.42, .85, n), 1.6) + vec3(.10, .07, .13) * pow(smoothstep(.5, .9, m), 2.);
  } else {
    // a galactic band, tilted across the view, with dust lanes
    float h = dot(d, normalize(vec3(.38, .9, -.12)));
    float warp = (fbm(d * 3.) - .5) * .35;
    float band = exp(-pow((h + warp) * 3.4, 2.));
    float core = exp(-pow(length(d - normalize(vec3(.1, -.05, -1.))) * 1.9, 2.));
    float dust = smoothstep(.38, .68, fbm(d * 6. + 20.));
    float cloud = fbm(d * 3.4 + 40.);
    c = vec3(.03, .06, .12) + vec3(.10, .24, .42) * pow(cloud, 2.) * 1.5;
    c += band * mix(vec3(.42, .24, .12), vec3(1., .72, .42), core) * (.35 + .9 * dust);
    c += core * vec3(1., .82, .58) * .55;
  }
  o = vec4(sqrt(clamp(c, 0., 1.)), 1.); // sqrt keeps the dark end smooth in 8 bits
}`

const VIEW = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 hole; uniform float time, dim, travel; uniform vec2 look;
uniform sampler2D sky; out vec4 o;
${NOISE}
vec3 nebula(vec3 d, float side){
  float u = atan(d.x, -d.z) / 6.2831853 + .5, v = asin(clamp(d.y, -1., 1.)) / 3.1415927 + .5;
  vec3 c = texture(sky, vec2((clamp(u, .002, .998) + side) * .5, v)).rgb;
  return c * c;
}
float stars(vec3 d, float n, float keep, float size){
  vec3 q = d * n, id = floor(q), h = hash3(id);
  if (h.x > keep) return 0.;
  vec3 s = normalize(id + .25 + .5 * hash3(id + 5.));
  float r = length(d - s) * n;
  float tw = .75 + .25 * sin(time * (1. + 2. * h.y) + h.z * 40.);
  return smoothstep(size, 0., r) * (.3 + .7 * h.y * h.y) * tw;
}
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0,s, 0,1,0, -s,0,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,-s, 0,s,c); }
vec3 bend(vec2 dir, float a){ return vec3(dir * sin(a), -cos(a)); }
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * res) / res.y;
  vec2 q = uv - hole.xy;
  float r = length(q), R = hole.z;
  vec2 dir = q / max(r, 1e-4);
  mat3 here = rotY(look.x + time * .004 + travel * .5) * rotX(look.y);
  mat3 there = rotY(-look.x * 2. + time * .012 - travel * 1.4) * rotX(-look.y * 2. + .15);
  float px = 1.6 / res.y;

  // outside: light passing near the mouth is pulled inward (Einstein lens)
  vec2 lensed = dir * (r - R * R / max(r, R * .6)) + hole.xy;
  vec3 dOut = here * normalize(vec3(lensed, -1.));
  float shear = clamp(1. - R * R / (r * r + 1e-4), 0., 1.);
  vec3 outside = nebula(dOut, 0.);
  outside += vec3(.80, .88, 1.) * (1.4 * stars(dOut, 60., .2, .07) + stars(dOut, 130., .16, .12)) * smoothstep(0., .35, shear);

  // inside: the whole far sky squeezed into a ball, wrapping harder toward the rim
  float t = clamp(r / R, 0., 1.);
  float a = t * .75 + 1.1 * pow(t, 5.) + .9 * pow(t, 24.);
  vec3 dIn = there * bend(dir, a);
  vec3 inside = nebula(dIn, 1.) * 1.15;
  inside += vec3(1., .94, .85) * (stars(dIn, 45., .25, .07) + .8 * stars(dIn, 90., .2, .1)) * (1. - pow(t, 6.));
  inside *= 1. - .45 * pow(t, 5.); // glass falls off at the edge

  float inMask = smoothstep(R + px, R - px, r);
  vec3 c = mix(outside, inside, inMask);
  // the thin bright ring where light wraps around the mouth
  float ring = exp(-pow((r - R) / (R * .012 + px), 2.));
  float lit = .55 + .45 * dot(dir, normalize(vec2(-.6, .8)));
  c += ring * mix(vec3(.45, .62, .95), vec3(1., .80, .55), lit) * (.25 + .6 * lit);
  c += exp(-max(r - R, 0.) / (R * .10)) * (1. - inMask) * vec3(.05, .08, .15);

  c *= dim;
  c += (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 255.; // dither, no banding
  o = vec4(c, 1.);
}`

type Pose = { x: number; y: number; r: number; dim: number }

// x and y are fractions of the viewport from its centre, r is a fraction of its height.
// Sections with running text get a dimmer sky.
const POSES: Record<SceneState, Pose> = {
  hero: { x: 0.22, y: 0.02, r: 0.4, dim: 1 },
  skills: { x: 0, y: -0.04, r: 0.46, dim: 0.62 },
  projects: { x: 0, y: 0.12, r: 0.4, dim: 0.85 },
  about: { x: 0.36, y: 0.24, r: 0.3, dim: 0.6 },
  contact: { x: 0.25, y: -0.02, r: 0.42, dim: 0.85 },
}
const POSES_MOBILE: Record<SceneState, Pose> = {
  hero: { x: 0, y: -0.24, r: 0.2, dim: 1 },
  skills: { x: 0, y: 0.08, r: 0.24, dim: 0.65 },
  projects: { x: 0, y: 0.12, r: 0.22, dim: 0.85 },
  about: { x: 0.34, y: 0.36, r: 0.13, dim: 0.6 },
  contact: { x: 0.34, y: 0.36, r: 0.13, dim: 0.6 },
}

export default function Wormhole() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    if (!canvas || !gl) return // the plain page colour is the fallback
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const program = (frag: string) => {
      const pr = gl.createProgram()!
      for (const [type, src] of [
        [gl.VERTEX_SHADER, VERT],
        [gl.FRAGMENT_SHADER, frag],
      ] as const) {
        const sh = gl.createShader(type)!
        gl.shaderSource(sh, src)
        gl.compileShader(sh)
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('Wormhole shader:', gl.getShaderInfoLog(sh))
        gl.attachShader(pr, sh)
      }
      gl.bindAttribLocation(pr, 0, 'p')
      gl.linkProgram(pr)
      return pr
    }

    const quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    // 1. paint the skies once
    const W = 2048
    const H = 512
    const sky = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, sky)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    const fb = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sky, 0)
    const bake = program(BAKE)
    gl.useProgram(bake)
    gl.uniform2f(gl.getUniformLocation(bake, 'res'), W, H)
    gl.viewport(0, 0, W, H)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.deleteFramebuffer(fb)
    gl.deleteProgram(bake)

    // 2. the view
    const view = program(VIEW)
    gl.useProgram(view)
    const u = (n: string) => gl.getUniformLocation(view, n)
    const loc = { res: u('res'), hole: u('hole'), time: u('time'), dim: u('dim'), travel: u('travel'), look: u('look') }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 1.25)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(loc.res, canvas.width, canvas.height)
    }
    resize()

    const poseFor = () => (window.innerWidth < 768 ? POSES_MOBILE : POSES)[currentSceneState()]
    const cur = { ...poseFor() }
    let travel = window.scrollY / window.innerHeight
    const look = { x: 0, y: 0 }
    const mouse = { x: 0, y: 0 }

    const draw = (now: number, k: number) => {
      const to = poseFor()
      for (const key of ['x', 'y', 'r', 'dim'] as const) cur[key] += (to[key] - cur[key]) * k
      travel += (window.scrollY / window.innerHeight - travel) * k
      look.x += (mouse.x * 0.06 - look.x) * k
      look.y += (mouse.y * 0.04 - look.y) * k
      gl.uniform3f(loc.hole, (cur.x * window.innerWidth) / window.innerHeight, cur.y, cur.r)
      gl.uniform1f(loc.time, reduce ? 0 : now / 1000)
      gl.uniform1f(loc.dim, cur.dim)
      gl.uniform1f(loc.travel, reduce ? 0 : travel * 0.35)
      gl.uniform2f(loc.look, look.x, look.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    let raf = 0
    let last = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (now - last < 30) return // about 30fps is plenty for a slow sky
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      draw(now, 1 - Math.exp(-dt * 3))
    }
    const still = () => draw(0, 1) // reduced motion: redraw only when something changed
    const onResize = () => {
      resize()
      if (reduce) still()
    }
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5
      mouse.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('resize', onResize)
    if (reduce) {
      still()
      window.addEventListener('scroll', still, { passive: true })
    } else {
      raf = requestAnimationFrame(tick)
      window.addEventListener('pointermove', onMove, { passive: true })
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', still)
      window.removeEventListener('pointermove', onMove)
      gl.deleteProgram(view)
      gl.deleteTexture(sky)
      gl.deleteBuffer(quad)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
