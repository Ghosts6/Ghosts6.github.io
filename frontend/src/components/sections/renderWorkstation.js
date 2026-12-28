import {
  CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

function terminalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(380, 230, 10, 380, 230, 480);
  glow.addColorStop(0, '#103565');
  glow.addColorStop(1, '#040c23');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 768, 480);
  ctx.font = 'bold 105px monospace';
  ctx.fillStyle = '#d8f1ff';
  ctx.shadowColor = '#278aff';
  ctx.shadowBlur = 17;
  ctx.fillText('Kali Linux', 53, 154);
  ctx.shadowBlur = 0;

  // Kali's two-line shell prompt. Draw the circled K so it works without a symbol font.
  ctx.font = 'bold 63px monospace';
  ctx.fillStyle = '#65f3bf';
  ctx.fillText('┌──(', 35, 290);
  ctx.fillText(')─[~]', 567, 290);
  ctx.fillText('└─', 35, 368);
  ctx.fillStyle = '#80bdff';
  ctx.fillText('ghost', 186, 290);
  ctx.fillText('kali', 415, 290);
  ctx.fillText('$', 115, 368);
  ctx.strokeStyle = '#80bdff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(395, 270, 19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 33px monospace';
  ctx.fillText('K', 385, 282);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(182, 320, 31, 52);
  ctx.fillStyle = 'rgba(0,0,20,.14)';
  for (let y = 0; y < 480; y += 6) ctx.fillRect(0, y, 768, 2);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function renderWorkstation(canvas, context) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 3.4, -3.4, 0.1, 50);
  camera.position.set(0, 5, 17);
  camera.lookAt(0, 0, 0);
  const light = new DirectionalLight(0xfffaf2, 2.6);
  light.position.set(-4, 8, 6);
  const rim = new DirectionalLight(0x739bff, 2.3);
  rim.position.set(5, 4, -6);
  const model = new Group();
  scene.add(model, light, rim, new HemisphereLight(0xe1eeff, 0x6475b0, 1.65));
  const plastic = color => new MeshStandardMaterial({ color, roughness: 0.65 });
  const ivory = plastic(0xe7e6dc);
  const gray = plastic(0x959eb6);
  const dark = plastic(0x202942);
  const blue = plastic(0x1655df);
  const green = new MeshBasicMaterial({ color: 0x40ffb3 });
  const shapes = new Map();
  function box(material, x, y, z, w, h, d, radius = 0.04) {
    const key = [w, h, d, radius].join();
    if (!shapes.has(key)) shapes.set(key, new RoundedBoxGeometry(w, h, d, 2, radius));
    const part = new Mesh(shapes.get(key), material);
    part.position.set(x, y, z);
    model.add(part);
    return part;
  }
  // CRT, recessed display, vents and drive bay.
  box(gray, 0, -1.87, -0.25, 3.8, 0.24, 2.63, 0.1);
  box(ivory, 0, 0.15, -0.45, 4.18, 3.9, 2.68, 0.22);
  box(gray, 0, 0.15, 0.82, 4.15, 3.84, 0.18);
  box(ivory, 0, 0.15, 1.05, 4.24, 3.98, 0.49, 0.19);
  box(gray, 0, 0.47, 1.29, 3.81, 2.83, 0.13, 0.065);
  box(dark, 0, 0.47, 1.36, 3.63, 2.66, 0.13, 0.065);
  const texture = terminalTexture();
  const screen = new Mesh(new PlaneGeometry(3.42, 2.31), new MeshBasicMaterial({ map: texture }));
  screen.position.set(0, 0.47, 1.43);
  model.add(screen);
  box(blue, -1.6, -1.35, 1.31, 0.42, 0.23, 0.06);
  box(green, -1.15, -1.35, 1.31, 0.15, 0.09, 0.05);
  box(dark, 0.98, -1.33, 1.31, 1.65, 0.12, 0.05);
  for (let i = 0; i < 10; i++) {
    box(dark, 2.09, 1.1, i * 0.19 - 1.36, 0.02, 1, 0.082);
  }
  // Keyboard, asymmetric modifier keys and a two-button mouse.
  box(gray, 0, -1.92, 2.59, 4.35, 0.22, 1.5, 0.1);
  box(dark, 0, -1.8, 2.59, 4.14, 0.06, 1.31);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 13; col++) {
      if (row === 3 && col >= 3 && col <= 9) continue;
      const accent = (row === 0 && col === 0) || (row === 2 && col === 12);
      box(accent ? blue : col === 12 || row === 3 ? gray : ivory,
        (col - 6) * 0.314, -1.71, 2.13 + row * 0.31, 0.28, 0.16, 0.27);
    }
  }
  box(ivory, 0, -1.71, 3.06, 2.16, 0.16, 0.27);
  box(ivory, 2.85, -1.82, 2.14, 0.78, 0.37, 1.16, 0.18);
  box(gray, 2.85, -1.63, 1.98, 0.05, 0.035, 0.42);
  model.position.set(-0.05, 0.2, -0.5);

  let frame = 0;
  const draw = () => {
    frame = 0;
    renderer.render(scene, camera);
  };
  function orient(event) {
    model.rotation.y = -0.42 + (event ? (event.offsetX / canvas.clientWidth - 0.5) * 0.65 : 0);
    model.rotation.x = event ? (event.offsetY / canvas.clientHeight - 0.5) * 0.18 : 0;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const reset = () => orient(null);
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.right = camera.top * width / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    reset();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('pointermove', orient);
  canvas.addEventListener('pointerleave', reset);
  resize();
  return {
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', orient);
      canvas.removeEventListener('pointerleave', reset);
      shapes.forEach(shape => shape.dispose());
      screen.geometry.dispose();
      texture.dispose();
      [ivory, gray, dark, blue, green, screen.material].forEach(material => material.dispose());
      renderer.dispose();
    },
  };
}
