import {
  AmbientLight, BoxGeometry, CylinderGeometry, DirectionalLight, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, Scene,
  TorusGeometry, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// All geometry is procedural. Render on interaction and stop once the packet lands.
export function renderNetwork(canvas, context) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new Scene();
  const camera = new OrthographicCamera(-6, 6, 2.5, -2.5, 0.1, 50);
  camera.position.set(0, 6, 12);
  camera.lookAt(0, 0.45, 0);
  const world = new Group();
  scene.add(world, new AmbientLight(0xb1d6ff, 1.8));
  const sun = new DirectionalLight(0xffffff, 3);
  sun.position.set(-4, 8, 4);
  scene.add(sun);
  const rim = new DirectionalLight(0x428aff, 4);
  rim.position.set(3, 3, -4);
  scene.add(rim);

  const lit = color => new MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.2 });
  const flat = color => new MeshBasicMaterial({ color });
  const shell = lit(0x3376e6), lid = lit(0x93caff), navy = lit(0x102346);
  const cyan = flat(0x5de8ff), mint = flat(0x5cf6bf), wire = flat(0x458bcc);
  const unit = new BoxGeometry();
  function mesh(parent, geometry, material, x, y, z) {
    const object = new Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  function box(parent, material, x, y, z, w, h, d) {
    const object = mesh(parent, unit, material, x, y, z);
    object.scale.set(w, h, d);
    return object;
  }
  function disk(parent, material, radius, height, y) {
    return mesh(parent, new CylinderGeometry(radius, radius, height, 48), material, 0, y, 0);
  }
  const nodes = [-3.85, 0, 3.85].map((x, index) => {
    const node = new Group();
    node.position.x = x;
    node.rotation.y = index === 2 ? -0.45 : 0.42;
    world.add(node);
    disk(node, navy, 1.33, 0.15, -0.68);
    const ring = mesh(node, new TorusGeometry(1.28, 0.035, 6, 64), wire, 0, -0.58, 0);
    ring.rotation.x = Math.PI / 2;
    if (index !== 1) {
      // Monitor and stand.
      box(node, shell, 0, -0.45, 0, 1.15, 0.12, 0.65);
      box(node, lid, 0, -0.15, 0, 0.24, 0.7, 0.18);
      mesh(node, new RoundedBoxGeometry(2.22, 1.46, 0.22, 2, 0.1), lid, 0, 0.72, 0);
      box(node, navy, 0, 0.73, 0.115, 2.04, 1.25, 0.025);
      [1.2, 0.8, 1.42, 0.65].forEach((length, row) =>
        box(node, row % 2 ? mint : cyan, -0.78 + length / 2, 1.08 - row * 0.23, 0.14, length, 0.065, 0.02));
    } else {
      const rack = new RoundedBoxGeometry(1.86, 0.58, 1.52, 2, 0.1);
      for (let i = 0; i < 3; i++) {
        const y = -0.17 + i * 0.73;
        mesh(node, rack, i === 2 ? lid : shell, 0, y, 0);
        box(node, navy, 0, y, 0.76, 1.62, 0.32, 0.04);
        box(node, cyan, -0.32, y, 0.79, 0.72, 0.055, 0.025);
        box(node, mint, 0.58, y, 0.79, 0.13, 0.13, 0.025);
      }
    }
    return { ring, node };
  });
  for (const x of [-1.92, 1.92]) {
    box(world, wire, x, -0.56, 0, 1.35, 0.05, 0.05);
  }
  const signal = mesh(world, new RoundedBoxGeometry(0.38, 0.38, 0.38, 2, 0.06), flat(0xffca52), 0, 0, 0);
  const start = new Vector3(), end = new Vector3();
  let frame = 0;
  let began = 0;
  let moving = false;
  function draw(now) {
    const t = moving ? Math.min(1, (now - began) / 850) : 1;
    signal.position.lerpVectors(start, end, t);
    signal.position.y += Math.sin(t * Math.PI) * 0.48;
    signal.rotation.set(0.4, t * Math.PI + 0.6, 0);
    renderer.render(scene, camera);
    frame = t < 1 ? requestAnimationFrame(draw) : 0;
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function select(step) {
    const index = [0, 1, 0, 2][step];
    const from = [0, 0, 2, 0][step];
    const lost = step === 1;
    nodes.forEach(({ ring }, i) => { ring.material = i === index ? mint : wire; });
    signal.material.color.setHex(lost ? 0xff695d : 0xffca52);
    start.set(nodes[from].node.position.x, 2.05, 0);
    end.set(nodes[index].node.position.x, 2.05, 0);
    began = performance.now();
    moving = from !== index;
    invalidate();
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.top = Math.max(2.55, 6 * height / width);
    camera.bottom = -camera.top;
    camera.right = camera.top * width / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    invalidate();
  }
  function tilt(event) {
    world.rotation.y = event ? (event.offsetX / canvas.clientWidth - 0.5) * 0.38 : 0;
    invalidate();
  }
  const reset = () => tilt(null);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('pointermove', tilt);
  canvas.addEventListener('pointerleave', reset);
  resize();
  return {
    select,
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', tilt);
      canvas.removeEventListener('pointerleave', reset);
      scene.traverse(object => {
        if (object.isMesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
