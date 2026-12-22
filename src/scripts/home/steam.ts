// Soft rising steam, drawn on one small WebGL canvas. Returns null when WebGL isn't there.
const frag = `precision mediump float;
uniform vec2 res, src; uniform float t, w, amt;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
void main(){
  vec2 p = (gl_FragCoord.xy - src) / w;
  float drift = fbm(vec2(p.y*1.4 - t*.22, t*.07)) - .47;
  p.x += drift * (.25 + p.y*.75);
  float wide = .3 + p.y*.2;
  float m = smoothstep(wide, 0., abs(p.x)) * smoothstep(-.12, .22, p.y) * smoothstep(1.15, .2, p.y);
  float d = fbm(vec2(p.x*3.6, p.y*1.9 - t*.42) + drift);
  float a = smoothstep(.36, .82, d) * m * amt;
  gl_FragColor = vec4(vec3(1.), 1.) * a;
}`;
export function steam(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (k: string) => gl.getUniformLocation(pr, k);
  const U = { res: u('res'), src: u('src'), t: u('t'), w: u('w'), amt: u('amt') };
  const K = 0.4; let blank = false;
  return {
    size(w: number, h: number) { canvas.width = Math.round(w * K); canvas.height = Math.round(h * K); gl.viewport(0, 0, canvas.width, canvas.height); },
    /** x, y: where the steam leaves the food; w: how wide the tin is; amt: 0 to 1 */
    draw(x: number, y: number, w: number, amt: number, t: number) {
      if (amt < 0.01) { if (!blank) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); blank = true; } return; }
      blank = false;
      gl.uniform2f(U.res, canvas.width, canvas.height); gl.uniform2f(U.src, x * K, canvas.height - y * K);
      gl.uniform1f(U.w, w * K); gl.uniform1f(U.amt, amt); gl.uniform1f(U.t, t % 600);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
