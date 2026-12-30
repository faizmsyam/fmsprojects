/*! FMS Projects | (c) 2026 FMS Projects */
/* The plaza: the FMS mark stands on a flat field, and its shadow opens the screens of one product.
   WebGL 2, no library. The shadow is the mark itself, pressed flat along the light and written into the stencil.
   The picture is painted only where the stencil says shadow, so its edge is as sharp as the mark.

     const plaza = FmsPlaza.open(canvas);                     // null without WebGL 2
     plaza.paint(0, { sky, ground, face, side, top });        // colors of one hour
     plaza.picture(0, image);
     Object.assign(plaza.state, { turn: .4, long: 1.4 });     // where the shadow points, and how long it is
     plaza.draw();

   from, to and edge run the change of hour: everything left of the slanted edge still has the old hour. */
(() => {
  'use strict';

  /* The official mark, in its own box of 400 by 500. */
  const MARK = [
    'M10.0003 190 C2.5665 190 -2.2684 182.1769 1.0561 175.5279 L83.2921 11.0557 C86.68 4.28 93.6052 0 101.1807 0 L379.9997 0 C387.4335 0 392.2684 7.8231 388.9439 14.4721 L342.9439 106.4721 C341.25 109.86 337.7874 112 333.9997 112 L172.6525 112 C167.3497 112 162.502 114.996 160.1305 119.739 L127.7639 184.4721 C126.07 187.86 122.6074 190 118.8197 190 Z',
    'M129.4277 230.8887 C132.8481 224.205 139.7237 220 147.2317 220 L389.9997 220 C397.4335 220 402.2684 227.8231 398.9439 234.4721 L352.9439 326.4721 C351.25 329.86 347.7874 332 343.9997 332 L207.8325 332 C202.5297 332 197.682 334.996 195.3105 339.739 L117.9443 494.4715 C114.259 501.8419 103.741 501.8419 100.0557 494.4715 L50.1723 394.7046 C48.7499 391.8598 48.7656 388.5081 50.2145 385.6768 Z',
  ];
  const TALL = 4;
  const WIDE = 3.2;
  const DEEP = 0.78;

  /* ---------- the mark as a solid ---------- */
  const outline = d => {
    const points = [];
    let at = [0, 0];
    for (const [, kind, rest] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
      const n = rest.trim().split(/[\s,]+/).map(Number);
      if (kind === 'M' || kind === 'L') points.push((at = [n[0], n[1]]));
      if (kind === 'C') {
        const [a, b, c, e] = [at, [n[0], n[1]], [n[2], n[3]], [n[4], n[5]]];
        for (let i = 1; i <= 7; i += 1) {
          const t = i / 7;
          const s = 1 - t;
          points.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * e[k]));
        }
        at = e;
      }
    }
    const [first, last] = [points[0], points.at(-1)];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) < 0.01) points.pop();
    return points.map(([x, y]) => [((x - 200) / 400) * WIDE, ((500 - y) / 500) * TALL]);
  };
  const area = p => p.reduce((sum, [x, y], i) => sum + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2;
  /* Cuts one corner after another off the outline. */
  const triangles = p => {
    const left = p.map((_, i) => i);
    const turn = (a, b, c) => (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]);
    const inside = (k, a, b, c) => turn(a, b, k) > 0 && turn(b, c, k) > 0 && turn(c, a, k) > 0;
    const out = [];
    for (let guard = 0; left.length > 3 && guard < 9000; guard += 1) {
      const n = left.length;
      const at = left.findIndex((b, i) => {
        const [a, c] = [left[(i + n - 1) % n], left[(i + 1) % n]];
        return turn(a, b, c) > 1e-9 && !left.some(k => k !== a && k !== b && k !== c && inside(k, a, b, c));
      });
      const i = Math.max(0, at);
      out.push(left[(i + n - 1) % n], left[i], left[(i + 1) % n]);
      left.splice(i, 1);
    }
    return [...out, ...left];
  };
  const solid = () => {
    const data = [];
    const z = DEEP / 2;
    for (const d of MARK) {
      let p = outline(d);
      if (area(p) < 0) p = p.reverse();
      const cut = triangles(p);
      for (let i = 0; i < cut.length; i += 3) {
        const [a, b, c] = [p[cut[i]], p[cut[i + 1]], p[cut[i + 2]]];
        for (const [x, y] of [a, b, c]) data.push(x, y, z, 0, 0, 1);
        for (const [x, y] of [a, c, b]) data.push(x, y, -z, 0, 0, -1);
      }
      p.forEach(([x, y], i) => {
        const [u, v] = p[(i + 1) % p.length];
        const far = Math.hypot(u - x, v - y) || 1;
        const way = [(v - y) / far, (x - u) / far, 0];
        for (const q of [[x, y, z], [x, y, -z], [u, v, -z], [x, y, z], [u, v, -z], [u, v, z]]) data.push(...q, ...way);
      });
    }
    return new Float32Array(data);
  };

  /* ---------- matrices, column by column ---------- */
  const times = (a, b) => {
    const out = new Float32Array(16);
    for (let c = 0; c < 16; c += 4) for (let r = 0; r < 4; r += 1) out[c + r] = a[r] * b[c] + a[r + 4] * b[c + 1] + a[r + 8] * b[c + 2] + a[r + 12] * b[c + 3];
    return out;
  };
  const unit = a => {
    const far = Math.hypot(...a) || 1;
    return a.map(n => n / far);
  };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const seen = (eye, target) => {
    const back = unit(eye.map((n, i) => n - target[i]));
    const side = unit(cross([0, 1, 0], back));
    const up = cross(back, side);
    return new Float32Array([side[0], up[0], back[0], 0, side[1], up[1], back[1], 0, side[2], up[2], back[2], 0, -dot(side, eye), -dot(up, eye), -dot(back, eye), 1]);
  };
  const lens = (field, aspect, near, far, [x, y]) => {
    const f = 1 / Math.tan(field / 2);
    return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, -x, -y, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
  };
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

  /* ---------- shaders ---------- */
  /* Every color comes twice: the old hour and the new one. A slanted edge, as steep as the ends of the mark, runs between them. */
  const HOUR = `
uniform vec2 uSize;
uniform float uEdge;
bool next() { return uEdge > 0. && gl_FragCoord.x > uSize.x + uSize.y * .5 - gl_FragCoord.y * .5 - uEdge * (uSize.x + uSize.y * .5); }`;
  const POINTS = `#version 300 es
layout(location = 0) in vec3 aPlace;
layout(location = 1) in vec3 aWay;
uniform mat4 uCamera, uModel;
out vec3 vPlace, vWay;
void main() { vec4 p = uModel * vec4(aPlace, 1.); vPlace = p.xyz; vWay = aWay; gl_Position = uCamera * p; }`;
  const SOLID = `#version 300 es
precision highp float;
in vec3 vPlace, vWay;
out vec4 oColor;
uniform vec3 uFace[2], uSide[2], uTop[2];
${HOUR}
void main() {
  int i = next() ? 1 : 0;
  vec3 way = normalize(vWay);
  vec3 color = way.z > .5 ? uFace[i] : way.y > .35 ? uTop[i] : uSide[i];
  oColor = vec4(color, 1.);
}`;
  const FIELD = `#version 300 es
precision highp float;
in vec3 vPlace, vWay;
out vec4 oColor;
uniform vec3 uFace[2];
${HOUR}
void main() { oColor = vec4(uFace[next() ? 1 : 0], 1.); }`;
  const PICTURE = `#version 300 es
precision highp float;
in vec3 vPlace, vWay;
out vec4 oColor;
uniform sampler2D uOld, uNew;
uniform vec3 uFace[2];
uniform vec2 uHas, uBox;
uniform vec3 uSun;
${HOUR}
void main() {
  /* Back along the light to the front of the mark: that is where this spot of the shadow comes from. */
  float high = (vPlace.z - ${(DEEP / 2).toFixed(3)}) / uSun.z;
  vec2 at = vec2((vPlace.x - high * uSun.x) / uBox.x + .5, high / uBox.y);
  vec2 dx = dFdx(at), dy = dFdy(at);
  at = clamp(at, .002, .998);
  bool now = next();
  vec4 art = now ? textureGrad(uNew, at, dx, dy) : textureGrad(uOld, at, dx, dy);
  oColor = vec4(mix(uFace[now ? 1 : 0], art.rgb, art.a * (now ? uHas.y : uHas.x)), 1.);
}`;

  function open(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, stencil: true, depth: true, powerPreference: 'low-power' });
    if (!gl) return null;
    let programs;
    let mark;
    let field;
    let art;
    let lost = false;
    const mesh = solid();
    const FAR = 900; // the lens ends long before that, so the horizon is always a straight line
    const plane = new Float32Array([[-FAR, 60], [FAR, 60], [FAR, -FAR], [-FAR, 60], [FAR, -FAR], [-FAR, -FAR]].flatMap(([x, z]) => [x, 0, z, 0, 1, 0]));
    const cover = new Float32Array([[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].flatMap(([x, y]) => [x, y, 0.999, 0, 0, 1]));

    const program = pixels => {
      const id = gl.createProgram();
      for (const [kind, text] of [[gl.VERTEX_SHADER, POINTS], [gl.FRAGMENT_SHADER, pixels]]) {
        const part = gl.createShader(kind);
        gl.shaderSource(part, text);
        gl.compileShader(part);
        gl.attachShader(id, part);
      }
      gl.linkProgram(id);
      if (!gl.getProgramParameter(id, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(id) || gl.getShaderInfoLog(gl.getAttachedShaders(id)[1]));
      const places = new Map();
      return { id, at: name => places.get(name) ?? places.set(name, gl.getUniformLocation(id, name)).get(name) };
    };
    const shape = data => {
      const array = gl.createVertexArray();
      gl.bindVertexArray(array);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (const i of [0, 1]) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
      }
      return { array, many: data.length / 6 };
    };
    const boot = () => {
      programs = { solid: program(SOLID), field: program(FIELD), picture: program(PICTURE) };
      mark = shape(mesh);
      field = { ground: shape(plane), sky: shape(cover) };
      art = new Map();
    };
    boot();

    const paints = [];
    const pictures = [];
    const state = {
      from: 0, to: 0, edge: 0, // the hours on both sides of the slanted edge
      turn: 0, long: 1.4, // which way the shadow falls, and how many times as long as the mark is tall
      eye: [0, 3.2, 11.5], look: [0, 1.4, 0], field: 0.62, move: [0, 0],
    };
    const FLAT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    let camera = FLAT;

    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    const texture = i => {
      const image = pictures[i];
      if (!image) return null;
      if (!art.has(i)) {
        const id = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, id);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, way, gl.CLAMP_TO_EDGE);
        if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        art.set(i, id);
      }
      return art.get(i);
    };
    const use = (one, camera_, model, colors) => {
      gl.useProgram(one.id);
      gl.uniformMatrix4fv(one.at('uCamera'), false, camera_);
      gl.uniformMatrix4fv(one.at('uModel'), false, model);
      gl.uniform2f(one.at('uSize'), canvas.width, canvas.height);
      gl.uniform1f(one.at('uEdge'), state.edge);
      for (const [name, key] of colors) gl.uniform3fv(one.at(name), [...paints[state.from][key], ...paints[state.to][key]]);
    };
    const put = one => {
      gl.bindVertexArray(one.array);
      gl.drawArrays(gl.TRIANGLES, 0, one.many);
    };

    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      lost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      boot();
      plaza.draw();
    });

    const plaza = {
      canvas, state, TALL, WIDE,
      paint: (i, colors) => (paints[i] = Object.fromEntries(Object.entries(colors).map(([key, hex]) => [key, rgb(hex)]))),
      picture: (i, image) => (pictures[i] = image),
      has: i => Boolean(pictures[i]),
      /* Where a point of the plaza is on the page, in pixels from the corner of the canvas. */
      where: ([x, y, z]) => {
        const at = row => camera[row] * x + camera[row + 4] * y + camera[row + 8] * z + camera[row + 12];
        return [(at(0) / at(3) / 2 + 0.5) * canvas.clientWidth, (0.5 - at(1) / at(3) / 2) * canvas.clientHeight];
      },
      draw() {
        const [w, h] = [canvas.clientWidth, canvas.clientHeight];
        if (lost || !w || !h || !paints[state.from] || !paints[state.to]) return;
        const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (w * h)));
        const [cw, ch] = [Math.round(w * scale), Math.round(h * scale)];
        if (canvas.width !== cw || canvas.height !== ch) Object.assign(canvas, { width: cw, height: ch });
        camera = times(lens(state.field, w / h, 0.1, 240, state.move), seen(state.eye, state.look));
        const [sx, sz] = [state.long * Math.sin(state.turn), state.long * Math.cos(state.turn)];

        gl.viewport(0, 0, cw, ch);
        gl.disable(gl.STENCIL_TEST);
        gl.colorMask(true, true, true, true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        use(programs.field, FLAT, FLAT, [['uFace', 'sky']]);
        put(field.sky);
        use(programs.field, camera, FLAT, [['uFace', 'ground']]);
        put(field.ground);

        gl.enable(gl.STENCIL_TEST);
        gl.stencilFunc(gl.ALWAYS, 1, 255);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
        gl.colorMask(false, false, false, false);
        use(programs.field, camera, new Float32Array([1, 0, 0, 0, sx, 0, sz, 0, 0, 0, 1, 0, 0, 0, 0, 1]), []);
        put(mark);
        gl.colorMask(true, true, true, true);
        gl.stencilFunc(gl.EQUAL, 1, 255);
        gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
        const { picture } = programs;
        use(picture, camera, FLAT, [['uFace', 'shade']]);
        gl.uniform3f(picture.at('uSun'), sx, 1, sz);
        gl.uniform2f(picture.at('uBox'), WIDE, TALL);
        const both = [texture(state.from), texture(state.to)];
        gl.uniform2f(picture.at('uHas'), both[0] ? 1 : 0, both[1] ? 1 : 0);
        both.forEach((id, i) => {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, id ?? both[1 - i]);
          gl.uniform1i(picture.at(i ? 'uNew' : 'uOld'), i);
        });
        put(field.ground);
        gl.activeTexture(gl.TEXTURE0);
        gl.disable(gl.STENCIL_TEST);

        gl.enable(gl.DEPTH_TEST);
        use(programs.solid, camera, FLAT, [['uFace', 'face'], ['uSide', 'side'], ['uTop', 'top']]);
        put(mark);
      },
    };
    return plaza;
  }

  window.FmsPlaza = { open, MARK };
})();
