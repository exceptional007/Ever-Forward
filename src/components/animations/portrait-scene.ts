import type { WaveSettings } from "@/data/content";
import {
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

export function createWave(canvas: HTMLCanvasElement, settings: () => WaveSettings) {
  const context = canvas.getContext("webgl2", { alpha: true, powerPreference: "low-power" });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const camera = new PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.z = 6;
  const scene = new Scene();
  const grid = new PlaneGeometry(2, 2, 160, 22);
  grid.setIndex(null);
  const uniforms = {
    time: { value: 0 },
    twistPhase: { value: 0 },
    size: { value: 2 },
    rotation: { value: 1 },
    intensity: { value: 1 },
    light: { value: false },
  };
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      uniform float time, twistPhase, size, rotation, intensity;
      varying float brightness;
      void main() {
        float x = position.x * 4.5;
        float v = position.y;
        float phase = x * 1.55 - time * 0.95;
        float twist = x * 0.86 * rotation - twistPhase;
        float radius = v * (0.68 + 0.12 * cos(phase));
        vec3 p = vec3(x, 0.46 * intensity * sin(phase) + radius * cos(twist),
                        0.38 * intensity * cos(phase) + radius * sin(twist));
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * eye;
        float depth = clamp(6.0 / -eye.z, 0.66, 1.5);
        gl_PointSize = size * depth;
        brightness = (0.45 + 0.5 * (depth - 0.65)) * (1.0 - smoothstep(0.78, 1.0, abs(position.x)));
      }`,
    fragmentShader: `
      uniform bool light;
      varying float brightness;
      void main() {
        float dotAlpha = 1.0 - smoothstep(0.27, 0.5, length(gl_PointCoord - 0.5));
        vec3 ink = light ? vec3(0.0, 0.48, 0.34) : vec3(0.067, 1.0, 0.6);
        gl_FragColor = vec4(ink, brightness * dotAlpha);
      }`,
  });
  const ribbon = new Points(grid, material);
  ribbon.frustumCulled = false;
  scene.add(ribbon);
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    ribbon.scale.x = camera.aspect / 2;
    uniforms.size.value = ratio * Math.min(3.3, Math.max(2, width / 185));
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  let previous = 0;
  let frame = 0;
  let visible = false;
  function draw(now: number) {
    const { speed, rotation, intensity } = settings();
    const delta = Math.min((now - previous) / 1000, 0.05) * speed;
    uniforms.time.value += delta;
    uniforms.twistPhase.value += delta * 0.48 * rotation;
    uniforms.rotation.value = rotation;
    uniforms.intensity.value = intensity;
    previous = now;
    const t = uniforms.time.value;
    uniforms.light.value = canvas.dataset["theme"] === "light";
    ribbon.rotation.set(
      0.42 * rotation * Math.sin(t * 0.36),
      0.24 * rotation * Math.sin(t * 0.28),
      0.095 * rotation * Math.cos(t * 0.4),
    );
    renderer.render(scene, camera);
    if (!canvas.hasAttribute("data-ready")) canvas.setAttribute("data-ready", "");
    frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !context?.isContextLost())
      frame = requestAnimationFrame(draw);
    else canvas.removeAttribute("data-ready");
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    sync();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", sync);
  canvas.addEventListener("webglcontextrestored", sync);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizeObserver.disconnect();
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", sync);
    canvas.removeEventListener("webglcontextrestored", sync);
    canvas.removeAttribute("data-ready");
    grid.dispose();
    material.dispose();
    renderer.dispose();
  };
}
