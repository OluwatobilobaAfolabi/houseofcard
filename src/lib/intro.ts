/**
 * The opening loader: a gold counter over the dark, while drops of liquid rise from the
 * bottom. Each drop bends the page photo inside it like a lens. At 100% the liquid floods
 * up and the page shows through it.
 *
 * This runs as an inline script at the top of <body>, before the first paint and before
 * React. It builds its own elements, so it is never there without JavaScript. It shows on
 * every full page load, including reloads (moving between pages inside the site does not
 * reload the page), and never with reduced motion or in automated browsers (the tests
 * turn it on themselves).
 *
 * The liquid is drawn by the graphics chip in a worker, so it stays smooth while the page
 * is busy starting up. Where a worker cannot draw it is drawn here instead, and where there
 * is no WebGL 2 the screen simply fades away at the end.
 *
 * Keep it plain JavaScript: it is sent as text with intro.toString(), and the drawing part
 * is sent to the worker as text too, so it must not use anything from outside itself.
 */
export function intro(name: string) {
  if (navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("animate" in Element.prototype)) return;

  const COUNT = 2400; // 0 to 100%
  const HOLD = 200; // 100% stays this long before the flood
  const WAIT = 2500; // most extra time to wait for the page to finish loading
  const FLOOD = 1400; // keep in step with FLOOD_MS in the drawing below

  type Port = { onmessage: ((event: MessageEvent) => void) | null; postMessage: (message: unknown, transfer?: Transferable[]) => void };
  type Given = { canvas: HTMLCanvasElement; width: number; height: number; scale: number };

  /** Draws the liquid. Runs in a worker, or on this page when a worker cannot draw. */
  const drawer = (port: Port, given?: Given) => {
    const FLOOD_MS = 1400;
    const scope = globalThis as unknown as { requestAnimationFrame?: (callback: (now: number) => void) => number };
    const nextFrame = (callback: (now: number) => void) => {
      if (scope.requestAnimationFrame) scope.requestAnimationFrame(callback);
      else setTimeout(() => callback(performance.now()), 16);
    };

    const vertex = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

    // The drops are metaballs: each adds to a field, and the liquid is where the field is
    // over 1. The field's slope gives each point of the surface a direction, which bends
    // the photo, lights the edge gold and puts a highlight on the top left.
    const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform float flood;
uniform float reveal;
uniform sampler2D photo;
uniform float hasPhoto;
uniform vec4 photoBox;
out vec4 colour;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  float m = min(size.x, size.y);
  float field = 0.0;
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 18; i++) {
    float n = float(i);
    float a = hash(n + 1.0), b = hash(n + 11.0), c = hash(n + 21.0), d = hash(n + 31.0);
    float age = time - (0.1 + 1.9 * a);
    if (age < 0.0) continue;
    float grow = smoothstep(0.0, 0.6, age);
    float x = (0.06 + 0.88 * c) * size.x + sin(time * (0.7 + b) + n * 2.3) * 0.02 * size.x;
    float y = size.y * (1.03 - age * mix(0.14, 0.4, b));
    float r = mix(0.018, 0.088, d * d) * m * grow * (1.0 + 4.0 * flood * flood);
    vec2 q = p - vec2(x, y);
    float wobble = 1.0 + 0.09 * sin(time * 2.2 + n * 1.7);
    q *= vec2(wobble, 1.0 / wobble);
    float dd = dot(q, q) + 1.0;
    float k = r * r / dd;
    field += k;
    slope -= 2.0 * k * q / dd;
  }
  // The flood: one great drop rising from below the screen.
  float big = flood * 1.3 * length(size);
  vec2 q = p - vec2(0.5 * size.x, 1.1 * size.y);
  float dd = dot(q, q) + 1.0;
  float k = big * big / dd;
  field += k;
  slope -= 2.0 * k * q / dd;

  float edgeWidth = fwidth(field);
  float inside = smoothstep(1.0 - edgeWidth, 1.0 + edgeWidth, field);
  float depth = clamp(1.0 - 1.0 / max(field, 0.0001), 0.0, 1.0);
  float edge = 1.0 - depth;
  vec2 inward = slope / (length(slope) + 0.0001);

  // The photo inside, bent towards the middle near the edge, like a lens.
  vec2 seen = p + inward * edge * edge * 0.07 * m * (1.0 - flood);
  vec2 uv = (seen - photoBox.xy) / photoBox.zw;
  float onPhoto = hasPhoto * step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec3 body = mix(vec3(0.08, 0.07, 0.055), texture(photo, clamp(uv, 0.0, 1.0)).rgb * 1.05, onPhoto);
  body *= 0.55 + 0.45 * smoothstep(0.0, 0.55, depth);

  vec3 gold = vec3(0.886, 0.741, 0.4);
  float rim = smoothstep(0.2, 0.0, depth);
  vec3 normal = normalize(vec3(-inward * edge * 1.6, 1.0));
  float shine = pow(max(dot(normal, normalize(vec3(-0.5, -0.6, 0.62))), 0.0), 36.0);
  vec3 liquid = body + gold * rim * 0.9 + vec3(1.0, 0.95, 0.85) * shine * 0.75;

  vec2 fromMiddle = (p / size - vec2(0.5, 0.46)) * vec2(1.0, size.y / size.x);
  vec3 dark = vec3(0.039, 0.035, 0.031) + vec3(0.05, 0.038, 0.018) * smoothstep(0.62, 0.0, length(fromMiddle) * 1.25);
  dark += gold * smoothstep(0.4, 1.0, field) * (1.0 - inside) * 0.07;

  // Once the flood begins, the liquid turns clear and the page shows through; the gold edge stays.
  float alpha = mix(1.0, max(1.0 - reveal, rim * (1.0 - flood)), inside);
  vec3 rgb = mix(dark, liquid, inside);
  colour = vec4(rgb * alpha, alpha);
}`;

    let gl: WebGL2RenderingContext | null = null;
    let canvas: HTMLCanvasElement | OffscreenCanvas | null = null;
    let scale = 1;
    let begun = 0;
    let floodAt = 0;
    let shown = false;
    let finished = false;
    type Box = [number, number, number, number];
    let photoBox: Box = [0, 0, 1, 1];
    let hasPhoto = 0;
    const names = ["size", "time", "flood", "reveal", "photo", "hasPhoto", "photoBox"] as const;
    const places = {} as Record<(typeof names)[number], WebGLUniformLocation | null>;

    const fail = () => { finished = true; port.postMessage({ type: "fail" }); };

    const resize = (width: number, height: number) => {
      if (!canvas || !gl) return;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

    const draw = (now: number) => {
      if (finished || !gl || !canvas) return;
      if (!begun) begun = now;
      const flooding = floodAt ? Math.min(1, (now - floodAt) / FLOOD_MS) : 0;
      gl.uniform2f(places.size, canvas.width, canvas.height);
      gl.uniform1f(places.time, (now - begun) / 1000);
      gl.uniform1f(places.flood, smooth(flooding));
      gl.uniform1f(places.reveal, smooth((flooding - 0.2) / 0.6));
      gl.uniform1f(places.hasPhoto, hasPhoto);
      gl.uniform4f(places.photoBox, photoBox[0] * scale, photoBox[1] * scale, photoBox[2] * scale, photoBox[3] * scale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; port.postMessage({ type: "ready" }); }
      if (flooding >= 1) {
        finished = true;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        port.postMessage({ type: "done" });
        return;
      }
      nextFrame(draw);
    };

    const start = (target: HTMLCanvasElement | OffscreenCanvas, width: number, height: number, pixels: number) => {
      canvas = target;
      scale = pixels;
      gl = target.getContext("webgl2", { premultipliedAlpha: true, antialias: false }) as WebGL2RenderingContext | null;
      if (!gl) return fail();
      const program = gl.createProgram();
      for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(kind);
        if (!shader) return fail();
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fail();
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, "corner");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      for (const name of names) places[name] = gl.getUniformLocation(program, name);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 18, 14, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(places.photo, 0);
      resize(width, height);
      nextFrame(draw);
    };

    const takePhoto = (url: string, box: Box) => {
      fetch(url)
        .then((response) => response.blob())
        .then((blob) => createImageBitmap(blob))
        .then((bitmap) => {
          if (!gl || finished) return;
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
          photoBox = box;
          hasPhoto = 1;
        })
        .catch(() => {});
    };

    port.onmessage = (event: MessageEvent) => {
      const message = event.data;
      if (message.type === "start") start(message.canvas, message.width, message.height, message.scale);
      else if (message.type === "size") resize(message.width, message.height);
      else if (message.type === "photo") takePhoto(message.url, message.box);
      else if (message.type === "flood" && !floodAt) floodAt = performance.now();
    };
    if (given) start(given.canvas, given.width, given.height, given.scale);
  };

  // The screen, with the counter over the liquid.
  const root = document.createElement("div");
  root.className = "intro";
  root.setAttribute("aria-hidden", "true");
  root.innerHTML = '<canvas class="intro-canvas"></canvas><div class="intro-ui"><p class="intro-name"></p><span class="intro-line"></span><span class="intro-count">0</span><span class="intro-pc">%</span></div>';
  (root.querySelector(".intro-name") as HTMLElement).textContent = name;
  document.body.appendChild(root);
  const canvas = root.querySelector("canvas") as HTMLCanvasElement;
  const ui = root.querySelector(".intro-ui") as HTMLElement;
  const line = root.querySelector(".intro-line") as HTMLElement;
  const count = root.querySelector(".intro-count") as HTMLElement;

  // Hold the page still underneath, without hiding the scroll bar (that would make
  // the page jump sideways when it comes back).
  const still = (event: Event) => event.preventDefault();
  addEventListener("wheel", still, { passive: false });
  addEventListener("touchmove", still, { passive: false });

  // Start the drawing: in a worker if the browser can, otherwise here.
  const scale = Math.min(devicePixelRatio || 1, 1.5);
  const size = () => ({ width: innerWidth, height: innerHeight });
  let port: Port | null = null;
  let worker: Worker | null = null;
  let drawing = false;
  let ended = false;
  const onResize = () => port?.postMessage({ type: "size", ...size() });
  const finish = () => {
    if (ended) return;
    ended = true;
    removeEventListener("wheel", still);
    removeEventListener("touchmove", still);
    removeEventListener("resize", onResize);
    worker?.terminate();
    root.remove();
  };
  const listen = (target: Port) => {
    port = target;
    target.onmessage = (event: MessageEvent) => {
      const type = event.data.type;
      if (type === "ready") drawing = true;
      else if (type === "done") finish();
      else if (type === "fail") drawing = false;
    };
  };
  try {
    if ("WebGL2RenderingContext" in window) {
      if ("transferControlToOffscreen" in canvas && "OffscreenCanvas" in window) {
        const code = `(${drawer.toString()})(self)`;
        worker = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
        worker.onerror = () => { drawing = false; };
        listen(worker as unknown as Port);
        const offscreen = canvas.transferControlToOffscreen();
        worker.postMessage({ type: "start", canvas: offscreen, scale, ...size() }, [offscreen]);
      } else {
        const channel = new MessageChannel();
        listen(channel.port1 as unknown as Port);
        drawer(channel.port2 as unknown as Port, { canvas, scale, ...size() });
      }
      addEventListener("resize", onResize);
    }
  } catch {
    drawing = false;
  }

  // Once the page is parsed, show its biggest photo on screen inside the drops.
  const findPhoto = () => {
    let best: HTMLImageElement | null = null;
    let bestArea = 0;
    for (const image of Array.from(document.images)) {
      const box = image.getBoundingClientRect();
      const area = Math.max(0, Math.min(box.right, innerWidth) - Math.max(box.left, 0)) * Math.max(0, Math.min(box.bottom, innerHeight) - Math.max(box.top, 0));
      if (area > bestArea && image.currentSrc) { best = image; bestArea = area; }
    }
    const send = (image: HTMLImageElement) => {
      if (!image.naturalWidth) return;
      const box = image.getBoundingClientRect();
      const style = getComputedStyle(image);
      const fit = style.objectFit === "contain" ? Math.min : Math.max;
      const fill = fit(box.width / image.naturalWidth, box.height / image.naturalHeight);
      const width = image.naturalWidth * fill;
      const height = image.naturalHeight * fill;
      const [x, y] = style.objectPosition.split(" ").map((part) => (part.endsWith("%") ? parseFloat(part) / 100 : 0.5));
      port?.postMessage({ type: "photo", url: image.currentSrc, box: [box.left + (box.width - width) * (x ?? 0.5), box.top + (box.height - height) * (y ?? 0.5), width, height] });
    };
    const photo = best;
    if (!photo) return;
    if (photo.naturalWidth) send(photo);
    else photo.addEventListener("load", () => send(photo), { once: true });
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", findPhoto, { once: true });
  else findPhoto();

  // The counter.
  const counted = (ms: number) => {
    const x = Math.min(1, Math.max(0, ms / COUNT));
    return x < 0.5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2;
  };
  let skipped = false;
  let flooded = false;
  const skip = () => { skipped = true; };
  root.addEventListener("pointerdown", skip);
  addEventListener("keydown", skip, { once: true });

  const flood = () => {
    if (flooded) return;
    flooded = true;
    removeEventListener("keydown", skip);
    count.textContent = "100";
    ui.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: "ease-in", fill: "forwards" });
    if (drawing) {
      root.style.background = "transparent";
      port?.postMessage({ type: "flood" });
      setTimeout(finish, FLOOD + 1500); // in case the drawing never says it is done
    } else {
      root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, delay: 200, easing: "ease-in-out", fill: "forwards" }).finished.then(finish);
    }
  };

  const begin = () => {
    const easing = "cubic-bezier(0.2, 0.7, 0.2, 1)";
    line.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 900, easing, fill: "both" });
    ui.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing, fill: "both" });
    const started = performance.now();
    let last = 0;
    let full = 0;
    const tick = (now: number) => {
      const value = skipped ? 100 : Math.round(100 * counted(now - started));
      if (value !== last) { last = value; count.textContent = String(value); }
      if (value === 100 && !full) full = now;
      const loaded = document.readyState === "complete" || now - full > WAIT;
      if (full && (skipped || (now - full > HOLD && loaded))) return flood();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Start once the heading font is ready, so the number never changes font part-way.
  const font = getComputedStyle(count);
  Promise.race([
    document.fonts.load(`${font.fontWeight} 100px ${font.fontFamily}`, "0123456789%"),
    new Promise((done) => setTimeout(done, 700)),
  ]).then(begin, begin);
}
