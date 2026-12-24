'use client'
import { useEffect, useRef } from 'react'
import { currentSceneState, type SceneState } from '@/lib/scene-state'

/*
  The page background: a black hole with a glowing disk, seen almost edge on.

  Every pixel near the hole follows its own light ray through the bent space around it
  (a Schwarzschild black hole, lengths in units of its radius). The disk is a flat ring, but rays
  that pass over and under the hole curve round and hit its far side, which draws the halo.
  Pixels further out only need a small, cheap correction.
*/

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const VIEW = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 hole; uniform float time, dim, travel; uniform vec2 look;
out vec4 o;

const float SHADOW = 2.6;  // apparent radius of the dark centre
const float INNER = 2.7, OUTER = 9.6; // disk edges
const float REACH = 13.;   // rays further out than this are not traced

float hash(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
vec3 hash3(vec3 p){ return vec3(hash(p), hash(p + 17.3), hash(p + 41.7)); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float stars(vec3 d, float n, float keep, float size){
  vec3 q = d * n, id = floor(q), h = hash3(id);
  if (h.x > keep) return 0.;
  vec3 s = normalize(id + .25 + .5 * hash3(id + 5.));
  float tw = .75 + .25 * sin(time * (1. + 2. * h.y) + h.z * 40.);
  return smoothstep(size, 0., length(d - s) * n) * (.25 + .75 * h.y * h.y) * tw;
}

// streaks of gas; the inner disk orbits faster, so the pattern is cross faded before it winds up
float gas(float r, float ang, float t){
  float a = ang + t * 5. / pow(r, 1.5);
  vec2 c = vec2(cos(a), sin(a));
  return .6 * noise(vec3(c * 2.6, r * 3.2)) + .4 * noise(vec3(c * 6., r * 9. + 7.));
}
vec4 disk(vec3 hit, float r){
  float ang = atan(hit.z, hit.x);
  float P = 14., k = time / P, f0 = fract(k), f1 = fract(k + .5);
  float g = mix(gas(r, ang, (f0 - .5) * P), gas(r, ang + 2., (f1 - .5) * P), abs(f0 * 2. - 1.));
  float edge = smoothstep(INNER, INNER + .5, r) * smoothstep(OUTER, OUTER * .55, r);
  float wisps = mix(1., smoothstep(.28, .72, g), smoothstep(4., 8., r));
  float heat = pow(INNER / r, 1.7) * (.7 + .6 * g);
  vec3 col = mix(vec3(1., .74, .56), vec3(1., .96, .93), smoothstep(.08, .34, heat));
  return vec4(col * heat * 4.6, clamp(edge * wisps * 1.15, 0., 1.));
}

mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0,s, 0,1,0, -s,0,c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,-s, 0,s,c); }

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * res) / res.y;
  // position around the hole, rolled so the disk climbs to the right
  float roll = .15 + look.x * .5;
  vec2 q = mat2(cos(roll), -sin(roll), sin(roll), cos(roll)) * (uv - hole.xy) / hole.z * SHADOW;
  float b = length(q);
  vec2 away = q / max(b, 1e-4);

  vec3 light = vec3(0.);
  float through = 1.;                 // how much of the sky still shows
  vec2 pull = -away * 2. / max(b, 1.); // far from the hole light bends by about 2 / b

  if (b < REACH) {
    vec3 p = vec3(q, 16.), v = vec3(0., 0., -1.);
    float tilt = .03 + look.y * .4;
    vec3 n = vec3(0., cos(tilt), sin(tilt));
    vec3 L = cross(p, v); float h2 = dot(L, L);
    float side = dot(p, n);
    bool fell = false;
    int crossed = 0;
    for (int i = 0; i < 120; i++) {
      float r = length(p);
      if (r < 1.02) { fell = true; break; }
      if (p.z < -16. || (r > 17. && dot(p, v) > 0.)) break;
      float h = clamp(r * .11, .06, 1.2);
      float r2 = r * r;
      v += -1.5 * h2 * p / (r2 * r2 * r) * h;
      vec3 next = p + v * h;
      float s1 = dot(next, n);
      if (side * s1 < 0.) {
        // later crossings are squeezed into a sliver at the photon ring, drawn cleanly below
        if (crossed++ > 1) { side = s1; p = next; continue; }
        vec3 hit = mix(p, next, side / (side - s1));
        float hr = length(hit);
        if (hr > INNER && hr < OUTER) {
          vec4 g = disk(hit, hr);
          light += through * g.a * g.rgb;
          through *= 1. - g.a * .92;
          if (through < .02) break;
        }
      }
      side = s1; p = next;
    }
    if (fell) through = 0.;
    vec3 w = normalize(v);
    pull = mix(w.xy, pull, smoothstep(REACH * .7, REACH, b));
  }

  // sky: nearly black, a blue haze around the hole, stars pushed aside by its gravity
  float c0 = cos(roll), s0 = sin(roll);
  vec2 bent = mat2(c0, s0, -s0, c0) * pull * hole.z / SHADOW * 2.2;
  vec3 d = rotY(look.x + time * .003 + travel * .4) * rotX(look.y) * normalize(vec3(uv + bent, -1.));
  float R = length(uv - hole.xy);
  vec3 sky = vec3(.0035, .0045, .0075) + vec3(.020, .032, .055) * exp(-R * 2.1);
  sky += vec3(.82, .89, 1.) * (1.1 * stars(d, 60., .13, .06) + .8 * stars(d, 130., .12, .11));
  // light scattered in the lens: a halo round the ring and a soft streak along the disk
  float bloom = .62 * exp(-abs(b - 3.7) * .8) + .16 * exp(-b * .2) + .22 * exp(-abs(q.y) * 1.9) * exp(-q.x * q.x * .02);
  bloom *= mix(.16, 1., smoothstep(SHADOW * .8, SHADOW * 1.15, b)); // the centre stays dark
  // the razor thin photon ring
  float ring = exp(-pow((b - SHADOW) / max(.04, 1.1 * SHADOW / (hole.z * res.y)), 2.)) * 1.3;

  vec3 c = sky * through + light + vec3(1., .93, .88) * ring + vec3(.80, .86, 1.) * bloom * .55;
  c = 1. - exp(-c * 1.15);
  c = pow(c, vec3(1. / 1.35)) * dim;
  c += (hash(vec3(gl_FragCoord.xy, 1.)) - .5) / 255.; // dither, no banding
  o = vec4(c, 1.);
}`

type Pose = { x: number; y: number; r: number; dim: number }

// x and y are fractions of the viewport from its centre. r is the radius of the dark centre as a
// fraction of the viewport height; the disk reaches about 3.7 times further.
// Sections with running text get a dimmer sky.
const POSES: Record<SceneState, Pose> = {
  hero: { x: 0.22, y: 0.17, r: 0.115, dim: 1 },
  skills: { x: 0.36, y: 0.2, r: 0.06, dim: 0.75 },
  projects: { x: 0.33, y: 0.22, r: 0.075, dim: 0.9 },
  about: { x: 0.24, y: -0.3, r: 0.11, dim: 0.5 },
  contact: { x: 0.25, y: 0.2, r: 0.1, dim: 0.9 },
}
const POSES_MOBILE: Record<SceneState, Pose> = {
  hero: { x: 0, y: -0.18, r: 0.046, dim: 1 },
  skills: { x: 0, y: -0.24, r: 0.06, dim: 0.9 },
  projects: { x: 0.22, y: 0.3, r: 0.035, dim: 0.9 },
  about: { x: 0.1, y: -0.36, r: 0.05, dim: 0.45 },
  contact: { x: 0.1, y: -0.36, r: 0.05, dim: 0.45 },
}

export default function BlackHole() {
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
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('Black hole shader:', gl.getShaderInfoLog(sh))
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

    const view = program(VIEW)
    gl.useProgram(view)
    const u = (n: string) => gl.getUniformLocation(view, n)
    const loc = { res: u('res'), hole: u('hole'), time: u('time'), dim: u('dim'), travel: u('travel'), look: u('look') }

    const resize = () => {
      // tracing is per pixel, so render at CSS resolution; the glow hides the upscale
      const dpr = Math.min(window.devicePixelRatio, 1)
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
      gl.deleteBuffer(quad)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
}
