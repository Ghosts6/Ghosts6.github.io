import {
  BoxGeometry, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshStandardMaterial, OrthographicCamera, Scene, TorusGeometry, WebGLRenderer,
} from 'three';

export function renderConstruction(canvas, context) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-5.4, 5.4, 3.6, -3.6, 0.1, 50);
  camera.position.set(0, 5, 20);
  camera.lookAt(0, 0, 0);
  const site = new Group();
  const sun = new DirectionalLight(0xfff4da, 3.1);
  sun.position.set(-4, 7, 5);
  const rim = new DirectionalLight(0xffe3ba, 2.4);
  rim.position.set(4, 4, -3);
  scene.add(site, sun, rim, new HemisphereLight(0xe5f4ff, 0x98a9da, 1.7));

  const paint = (color, metalness = 0) => new MeshStandardMaterial({ color, metalness, roughness: 0.32 });
  const amber = paint(0xff9706), steel = paint(0x202f50), blue = paint(0x144ac2);
  const gold = paint(0xffb20e, 0.35), glass = paint(0x246287), white = paint(0xf8fafc);
  const orange = paint(0xff4b12);
  const cube = new BoxGeometry();
  function add(shape, material, x, y, z) {
    const part = new Mesh(shape, material);
    part.position.set(x, y, z);
    site.add(part);
    return part;
  }
  function box(material, x, y, z, w, h, d) {
    const part = add(cube, material, x, y, z);
    part.scale.set(w, h, d);
    return part;
  }
  function cylinder(material, x, y, z, top, base, height) {
    return add(new CylinderGeometry(top, base, height, 48), material, x, y, z);
  }

  // Platform, mast and lattice boom.
  box(steel, 0, -2.51, 0, 7.5, 0.32, 3.15);
  box(blue, 0, -2.32, 0, 7.4, 0.08, 3.05);
  box(steel, -2.25, -2.06, 0, 1.5, 0.44, 1.42);
  for (const z of [-0.32, 0.32]) {
    for (const x of [-2.62, -1.88]) box(amber, x, 0, z, 0.15, 4.05, 0.15);
    for (let i = 0; i < 5; i++) {
      box(amber, -2.25, -1.5 + i * 0.76, z, 0.11, 1.04, 0.11).rotation.z = i % 2 ? 0.76 : -0.76;
    }
    for (const y of [1.85, 2.38]) box(amber, -0.3, y, z, 7.3, 0.14, 0.14);
    for (let i = 0; i < 12; i++) {
      box(amber, -3.6 + i * 0.6, 2.12, z, 0.1, 0.8, 0.11).rotation.z = i % 2 ? 0.84 : -0.84;
    }
  }
  box(steel, -3.47, 1.55, 0, 0.92, 0.64, 1);
  box(amber, -1.57, 1.31, 0.16, 1.02, 0.98, 0.98);
  box(glass, -1.53, 1.4, 0.19, 0.98, 0.58, 1);
  box(amber, -1.64, 1.4, 0.7, 0.08, 0.6, 0.06);
  const trolley = box(steel, 1.35, 1.78, 0, 0.72, 0.25, 0.92);
  const cable = box(steel, 1.35, 1.78, 0, 0.045, 1, 0.045);
  const payloadStart = site.children.length;
  // Sling and cup rotate together about the hook.
  for (const side of [-1, 1]) {
    box(steel, 1.35 + side * 0.37, 1.27, 0, 0.045, 1.32, 0.045).rotation.z = side * 0.62;
    add(new TorusGeometry(0.44, 0.09, 10, 32), gold, 1.35 + side * 0.76, 0.25, 0);
  }
  cylinder(gold, 1.35, 0.23, 0, 0.93, 0.47, 1.1);
  cylinder(gold, 1.35, 0.8, 0, 0.99, 0.99, 0.14);
  cylinder(gold, 1.35, -0.42, 0, 0.47, 0.16, 0.28);
  cylinder(gold, 1.35, -0.74, 0, 0.14, 0.22, 0.41);
  cylinder(gold, 1.35, -1, 0, 0.23, 0.55, 0.17);
  box(steel, 1.35, -1.21, 0, 1.22, 0.28, 1.03);
  box(gold, 1.35, -1.21, 0.52, 0.72, 0.16, 0.035);
  const payload = new Group();
  payload.position.set(1.35, 1.78, 0);
  for (const part of site.children.slice(payloadStart)) {
    part.position.sub(payload.position);
    payload.add(part);
  }
  site.add(payload);
  cylinder(white, 1.35, -2.03, 0, 1.14, 1.14, 0.5);
  cylinder(blue, 1.35, -1.78, 0, 1.19, 1.19, 0.12);
  for (const x of [-3.12, -0.51, 3.12]) {
    box(steel, x, -2.22, 1, 0.68, 0.12, 0.68);
    cylinder(orange, x, -1.8, 1, 0.064, 0.28, 0.78);
    cylinder(white, x, -1.78, 1, 0.15, 0.2, 0.16);
  }

  const start = performance.now();
  const smooth = t => t * t * (3 - 2 * t);
  let frame = 0;
  function draw(now) {
    // Move the trolley, let the load settle, then lower it onto the podium.
    const t = Math.min(1, (now - start) / 2300);
    const travel = smooth(Math.min(1, t / 0.62));
    const drop = 0.37 * smooth(Math.max(0, (t - 0.62) / 0.38));
    trolley.position.x = 1.35 + 1.38 * (1 - travel);
    payload.position.set(trolley.position.x, 1.78 - drop, 0);
    payload.rotation.z = 0.12 * Math.sin(t * 4 * Math.PI) * (1 - t) ** 2;
    cable.position.set(trolley.position.x, 1.78 - drop / 2, 0);
    cable.scale.y = drop;
    frame = t < 1 ? requestAnimationFrame(draw) : 0;
    renderer.render(scene, camera);
  }
  function tilt(event) {
    site.rotation.y = -0.24 + (event ? (event.offsetX / canvas.clientWidth - 0.5) * 0.68 : 0);
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const reset = () => tilt(null);
  const resize = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    reset();
  });
  resize.observe(canvas);
  canvas.addEventListener('pointermove', tilt);
  canvas.addEventListener('pointerleave', reset);
  return {
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener('pointermove', tilt);
      canvas.removeEventListener('pointerleave', reset);
      const parts = [...site.children.filter(part => part.isMesh), ...payload.children];
      new Set(parts.map(part => part.geometry)).forEach(shape => shape.dispose());
      new Set(parts.map(part => part.material)).forEach(material => material.dispose());
      renderer.dispose();
    },
  };
}
