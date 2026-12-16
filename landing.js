import * as THREE from './vendor/three.module.min.js';

const COLOR_PRIMARY = 0x7c5cff;
const COLOR_CYAN = 0x45d0ff;
const COLOR_MUTED = 0x8a8fa3;
const COLOR_AMBER = 0xf2c94c;

const CYCLE_SECONDS = 2.8;
const POSE_SECONDS = 1.25;
const TYPE_SECONDS = 0.95;
const SCREEN_SECONDS = 0.6;
const CAMERA_Z = 8;
const FLOOR_Y = -2.7;
const BEVEL = 0.022;

const SCREENS = {
  hero: { src: 'assets/screen-hero-on.png?v=20261216-1', aura: COLOR_PRIMARY },
  heroOff: { src: 'assets/screen-off.png', aura: COLOR_MUTED },
  heroOffLight: { src: 'assets/screen-off-light.png', aura: COLOR_CYAN },
  heroConnecting: { src: 'assets/screen-connecting.png', aura: COLOR_AMBER },
  heroConnectingLight: { src: 'assets/screen-connecting-light.png', aura: COLOR_AMBER },
  heroOn: { src: 'assets/screen-hero-on.png?v=20261216-1', aura: COLOR_PRIMARY },
  heroOnLight: { src: 'assets/screen-hero-on-light.png?v=20261216-1', aura: COLOR_CYAN },
  on: { src: 'assets/screen-on.png?v=20261216-1', aura: COLOR_PRIMARY },
  connecting: { src: 'assets/screen-connecting.png', aura: COLOR_AMBER },
  off: { src: 'assets/screen-off.png', aura: COLOR_MUTED },
  onLight: { src: 'assets/screen-hero-on-light.png?v=20261216-1', aura: COLOR_CYAN },
  offLight: { src: 'assets/screen-off-light.png', aura: COLOR_CYAN },
  connectingLight: { src: 'assets/screen-connecting-light.png', aura: COLOR_CYAN },
  profile: { src: 'assets/screen-profile.png?v=20261215-3', aura: COLOR_CYAN },
  profileLight: { src: 'assets/screen-profile-light.png?v=20261215-3', aura: COLOR_CYAN },
  devices: { src: 'assets/screen-devices.png', aura: COLOR_PRIMARY },
  devicesLight: { src: 'assets/screen-devices-light.png', aura: COLOR_CYAN },
  devicesRouter: { src: 'assets/screen-devices-router.png?v=20261215-6', aura: COLOR_PRIMARY },
  devicesRouterLight: { src: 'assets/screen-devices-router-light.png?v=20261215-6', aura: COLOR_CYAN },
  tablet: { src: 'assets/tv-android.png', aura: COLOR_CYAN },
  tabletLight: { src: 'assets/tv-android-light.png?v=20261216-1', aura: COLOR_CYAN },
  tv: { src: 'assets/tv-android.png', aura: COLOR_PRIMARY },
  tvLight: { src: 'assets/tv-android-light.png?v=20261216-1', aura: COLOR_CYAN },
  tvConnected: { src: 'assets/tv-connected.png?v=20261216-1', aura: COLOR_PRIMARY },
  tvConnectedLight: { src: 'assets/tv-connected-light.png?v=20261216-1', aura: COLOR_CYAN },
};

const CYCLE_TYPES = [['phone', 'off'], ['tablet', 'tablet'], ['tv', 'tv']];
const CYCLE_SCREENS = ['on', 'connecting', 'profile', 'devices'];

const TYPES = {
  phone: { w: 1.48, h: 3.07, depth: 0.13, radius: 0.21, bezel: 0.06, stand: 0, cam: 1, buttons: 1 },
  tablet: { w: 3.38, h: 2.18, depth: 0.1, radius: 0.17, bezel: 0.09, stand: 0, cam: 1, buttons: 0 },
  tv: { w: 4.6, h: 2.66, depth: 0.09, radius: 0.05, bezel: 0.06, stand: 1, cam: 0, buttons: 0 },
};
const TYPE_NAMES = Object.keys(TYPES);
const PARAM_KEYS = ['w', 'h', 'depth', 'radius', 'bezel', 'stand', 'cam', 'buttons'];

const track = document.getElementById('track');
const slides = Array.from(document.querySelectorAll('.slide'));
const dots = Array.from(document.querySelectorAll('.dot'));
const countEl = document.querySelector('.deck-count b');
const barEl = document.querySelector('.deck-bar i');
const slideCount = slides.length;
const SLIDE_COOLDOWN_MS = 1300;
const SLIDE_LOCK_MS = 1100;
const WHEEL_THRESHOLD = 48;

function purchaseDialogIsOpen() {
  const dialog = document.getElementById('purchase-dialog');
  return Boolean(dialog && dialog.open);
}

function slideIndexForHash() {
  const target = window.location.hash.slice(1);
  if (!target) return null;
  const found = slides.findIndex((slide) => slide.id === target);
  return found === -1 ? null : found;
}

const initialSlide = slideIndexForHash();
window.history.scrollRestoration = 'manual';

let index = initialSlide ?? 0;
let locked = false;
let wheelAccumulator = 0;
let wheelDirection = 0;
let wheelLastTime = 0;
let wheelCooldownUntil = 0;
const slideListeners = [];
const slidePositions = [];
const themeListeners = [];
let lightTheme = false;
let themeChosen = false;
const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
try {
  const savedTheme = localStorage.getItem('flipvpn-landing-theme');
  themeChosen = savedTheme === 'light' || savedTheme === 'dark';
  lightTheme = themeChosen ? savedTheme === 'light' : systemTheme.matches;
} catch (error) {
  lightTheme = systemTheme.matches;
}
document.body.classList.toggle('light-theme', lightTheme);

function setTheme(light) {
  lightTheme = light;
  themeChosen = true;
  document.body.classList.toggle('light-theme', lightTheme);
  const toggle = document.getElementById('theme-toggle');
  toggle.setAttribute('aria-label', lightTheme ? 'Включить тёмную тему' : 'Включить светлую тему');
  toggle.setAttribute('aria-pressed', String(lightTheme));
  try {
    localStorage.setItem('flipvpn-landing-theme', lightTheme ? 'light' : 'dark');
  } catch (error) {
    lightTheme = light;
  }
  themeListeners.forEach((listener) => listener(lightTheme));
}

document.getElementById('theme-toggle').addEventListener('click', () => setTheme(!lightTheme));
document.getElementById('theme-toggle').setAttribute('aria-pressed', String(lightTheme));
document.getElementById('theme-toggle').setAttribute('aria-label', lightTheme ? 'Включить тёмную тему' : 'Включить светлую тему');
systemTheme.addEventListener('change', (event) => {
  if (!themeChosen) setTheme(event.matches);
});

function applySlideState() {
  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
    dot.setAttribute('aria-current', i === index ? 'true' : 'false');
  });
  slides.forEach((slide, i) => {
    slide.classList.toggle('is-active', i === index);
  });
  countEl.textContent = String(index + 1).padStart(2, '0');
  barEl.style.transform = `scaleX(${(index + 1) / slideCount})`;
}

function goTo(next) {
  if (purchaseDialogIsOpen()) return;
  const clamped = Math.max(0, Math.min(slideCount - 1, next));
  if (clamped === index || locked) return;
  const previous = index;
  slides.forEach((slide, i) => {
    if (i === previous || i === clamped) {
      slide.style.visibility = 'visible';
      slide.style.zIndex = i === clamped ? '2' : '1';
    }
  });
  index = clamped;
  wheelAccumulator = 0;
  wheelDirection = 0;
  wheelCooldownUntil = performance.now() + SLIDE_COOLDOWN_MS;
  track.style.transform = `translateY(calc(var(--slide-h) * -${index}))`;
  locked = true;
  window.setTimeout(() => {
    locked = false;
    slides.forEach((slide, i) => {
      slide.style.visibility = i === index ? 'visible' : '';
      slide.style.zIndex = '';
    });
  }, SLIDE_LOCK_MS);
  applySlideState();
  slideListeners.forEach((listener) => listener(index, previous));
}

function bindNavigation() {
  document.querySelectorAll('[data-slide]').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();
      goTo(parseInt(element.dataset.slide, 10));
      element.blur();
    });
  });

  window.addEventListener('hashchange', () => {
    const target = slideIndexForHash();
    if (target === null) return;
    window.scrollTo(0, 0);
    goTo(target);
  });

  window.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || purchaseDialogIsOpen()) return;
      const now = performance.now();
      if (now < wheelCooldownUntil || locked) return;
      const direction = event.deltaY > 0 ? 1 : event.deltaY < 0 ? -1 : 0;
      if (!direction) return;
      const multiplier = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const amount = event.deltaY * multiplier;
      if (now - wheelLastTime > 180 || (wheelDirection && direction !== wheelDirection)) {
        wheelAccumulator = 0;
      }
      wheelDirection = direction;
      wheelLastTime = now;
      wheelAccumulator += amount;
      const threshold = event.deltaMode === 0 ? WHEEL_THRESHOLD : 1;
      if (Math.abs(wheelAccumulator) >= threshold) {
        goTo(index + Math.sign(wheelAccumulator));
        wheelAccumulator = 0;
      }
    },
    { passive: true }
  );

  let touchStartY = null;
  let touchMoved = false;
  window.addEventListener('touchstart', (event) => {
    if (locked || purchaseDialogIsOpen()) {
      touchStartY = null;
      return;
    }
    touchStartY = event.touches[0].clientY;
    touchMoved = false;
  }, { passive: true });
  window.addEventListener('touchmove', (event) => {
    if (touchStartY === null || touchMoved || purchaseDialogIsOpen()) return;
    const delta = touchStartY - event.touches[0].clientY;
    if (Math.abs(delta) > 46) {
      touchMoved = true;
      goTo(index + (delta > 0 ? 1 : -1));
    }
  }, { passive: true });
  window.addEventListener('touchend', () => {
    touchStartY = null;
    touchMoved = false;
  }, { passive: true });

  window.addEventListener('keydown', (event) => {
    if (purchaseDialogIsOpen()) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') goTo(index + 1);
    else if (event.key === 'ArrowUp' || event.key === 'PageUp') goTo(index - 1);
    else if (event.key === 'Home') goTo(0);
    else if (event.key === 'End') goTo(slideCount - 1);
  });
}

function lerp(from, to, t) {
  return from + (to - from) * t;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function makeGlowTexture() {
  const size = 128;
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = size;
  glowCanvas.height = size;
  const context = glowCanvas.getContext('2d');
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.3, 'rgba(255,255,255,0.5)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(glowCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeCloudTexture() {
  const size = 256;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = size;
  cloudCanvas.height = size;
  const context = cloudCanvas.getContext('2d');
  const blobs = [
    [0.25, 0.55, 0.32, 0.7],
    [0.48, 0.4, 0.4, 0.9],
    [0.72, 0.57, 0.3, 0.65],
    [0.5, 0.64, 0.4, 0.7],
  ];
  blobs.forEach(([x, y, radius, alpha]) => {
    const gradient = context.createRadialGradient(x * size, y * size, 0, x * size, y * size, radius * size);
    gradient.addColorStop(0, `rgba(255,255,255,${alpha})`);
    gradient.addColorStop(0.6, `rgba(255,255,255,${alpha * 0.45})`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  });
  const texture = new THREE.CanvasTexture(cloudCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeGridTexture() {
  const size = 1024;
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = size;
  gridCanvas.height = size;
  const context = gridCanvas.getContext('2d');
  context.strokeStyle = 'rgba(124,92,255,1)';
  context.lineWidth = 1.5;
  const step = size / 16;
  for (let i = 0; i <= 16; i += 1) {
    context.beginPath();
    context.moveTo(i * step, 0);
    context.lineTo(i * step, size);
    context.stroke();
    context.beginPath();
    context.moveTo(0, i * step);
    context.lineTo(size, i * step);
    context.stroke();
  }
  const mask = context.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
  mask.addColorStop(0, 'rgba(0,0,0,1)');
  mask.addColorStop(0.45, 'rgba(0,0,0,0.35)');
  mask.addColorStop(1, 'rgba(0,0,0,0)');
  context.globalCompositeOperation = 'destination-in';
  context.fillStyle = mask;
  context.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(gridCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makePoolTexture() {
  const size = 512;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = size;
  textureCanvas.height = size;
  const context = textureCanvas.getContext('2d');
  const image = context.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (x - size / 2) / (size / 2);
      const dy = (y - size / 2) / (size / 2);
      const radius = Math.sqrt(dx * dx + dy * dy);
      const broad = Math.exp(-radius * radius * 5.5);
      const core = Math.exp(-radius * radius * 26);
      const value = Math.round(255 * (broad * 0.55 + core * 0.45) * Math.pow(Math.max(0, 1 - radius), 0.5));
      const offset = (y * size + x) * 4;
      image.data[offset] = value;
      image.data[offset + 1] = value;
      image.data[offset + 2] = value;
      image.data[offset + 3] = value;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeVolumetricTexture() {
  const size = 512;
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = size;
  textureCanvas.height = size;
  const context = textureCanvas.getContext('2d');
  const image = context.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (x - size / 2) / (size / 2);
      const dy = (y - size / 2) / (size / 2);
      const radius = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      const fade = Math.pow(Math.max(0, 1 - radius), 2.7);
      const wisps = 0.87 + 0.13 * Math.sin(angle * 7 + radius * 17) * Math.cos(angle * 3 - radius * 11);
      const value = Math.round(255 * fade * wisps);
      const offset = (y * size + x) * 4;
      image.data[offset] = value;
      image.data[offset + 1] = value;
      image.data[offset + 2] = value;
      image.data[offset + 3] = value;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeEnvironment(renderer) {
  const environmentCanvas = document.createElement('canvas');
  environmentCanvas.width = 512;
  environmentCanvas.height = 256;
  const context = environmentCanvas.getContext('2d');
  context.fillStyle = '#06070c';
  context.fillRect(0, 0, 512, 256);
  const blob = (x, y, radius, color) => {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 512, 256);
  };
  blob(110, 70, 170, 'rgba(124,92,255,0.95)');
  blob(400, 120, 130, 'rgba(69,208,255,0.7)');
  blob(256, 24, 120, 'rgba(255,255,255,0.85)');
  context.fillStyle = 'rgba(255,255,255,0.95)';
  context.fillRect(196, 16, 124, 26);
  context.fillStyle = 'rgba(70,76,110,0.55)';
  context.fillRect(0, 196, 512, 60);
  const texture = new THREE.CanvasTexture(environmentCanvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(texture).texture;
  texture.dispose();
  pmrem.dispose();
  return environment;
}

function roundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

function extrudeRounded(w, h, r, depth) {
  const core = depth - BEVEL * 2;
  const geometry = new THREE.ExtrudeGeometry(roundedRectShape(w - BEVEL * 2, h - BEVEL * 2, Math.max(0.01, r - BEVEL)), {
    depth: core,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -core / 2);
  return geometry;
}

function shapeRounded(w, h, r) {
  const geometry = new THREE.ShapeGeometry(roundedRectShape(w, h, r), 10);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i += 1) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  uv.needsUpdate = true;
  return geometry;
}

function createRenderer(canvas) {
  try {
    const instance = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!instance.getContext()) throw new Error('no webgl context');
    instance.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    return instance;
  } catch (error) {
    return null;
  }
}

bindNavigation();
if (initialSlide !== null) {
  track.style.transition = 'none';
  track.style.transform = `translateY(calc(var(--slide-h) * -${index}))`;
}
applySlideState();
window.scrollTo(0, 0);
window.requestAnimationFrame(() => {
  window.scrollTo(0, 0);
  if (initialSlide !== null) track.style.transition = '';
});
window.addEventListener('scroll', () => {
  if (window.scrollY !== 0) window.scrollTo(0, 0);
}, { passive: true });
window.addEventListener('pageshow', () => {
  window.scrollTo(0, 0);
  const target = slideIndexForHash();
  if (target !== null && target !== index) goTo(target);
});
window.addEventListener('load', () => {
  window.scrollTo(0, 0);
  const target = slideIndexForHash();
  if (target !== null && target !== index) goTo(target);
});

const canvas = document.getElementById('scene');
const renderer = createRenderer(canvas);
if (!renderer) document.body.classList.add('no-webgl');

if (renderer) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  camera.position.set(0, 0, CAMERA_Z);
  scene.environment = makeEnvironment(renderer);

  scene.add(new THREE.HemisphereLight(0xe8eaff, 0x10141f, 0.65));
  const keyLight = new THREE.DirectionalLight(0xf5f3ff, 1.65);
  keyLight.position.set(-4, 6, 8);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(COLOR_CYAN, 1.1);
  rimLight.position.set(5, 1.5, -4);
  scene.add(rimLight);
  const fillLight = new THREE.DirectionalLight(COLOR_PRIMARY, 0.65);
  fillLight.position.set(-4, -1, 3);
  scene.add(fillLight);

  const glowTexture = makeGlowTexture();
  const volumetricTexture = makeVolumetricTexture();
  const cloudTexture = makeCloudTexture();
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  const PARTICLE_COUNT = 700;
  const PARTICLE_NEAR = -1.5;
  const PARTICLE_SPAN = 42;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  const particleColors = new Float32Array(PARTICLE_COUNT * 3);
  const palette = [new THREE.Color(COLOR_MUTED), new THREE.Color(COLOR_PRIMARY), new THREE.Color(COLOR_CYAN)];
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    particlePositions[i * 3] = (Math.random() * 2 - 1) * 13;
    particlePositions[i * 3 + 1] = (Math.random() * 2 - 1) * 7.5;
    particlePositions[i * 3 + 2] = PARTICLE_NEAR - Math.random() * PARTICLE_SPAN;
    const pick = Math.random();
    const color = palette[pick < 0.55 ? 0 : pick < 0.82 ? 1 : 2];
    particleColors[i * 3] = color.r;
    particleColors[i * 3 + 1] = color.g;
    particleColors[i * 3 + 2] = color.b;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      size: 0.085,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(particles);
  const atmosphereClouds = [];
  const cloudPositions = [
    [-5, 3, -18, 12, 7],
    [5, 1.5, -22, 14, 8],
    [0, -2.5, -25, 16, 6],
  ];
  cloudPositions.forEach(([x, y, z, w, h]) => {
    const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTexture, transparent: true, opacity: 0, depthWrite: false, depthTest: true }));
    cloud.position.set(x, y, z);
    cloud.scale.set(w, h, 1);
    scene.add(cloud);
    atmosphereClouds.push(cloud);
  });

  const gridTexture = makeGridTexture();
  gridTexture.anisotropy = maxAnisotropy;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 34),
    new THREE.MeshBasicMaterial({ map: gridTexture, transparent: true, opacity: 0.17, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, FLOOR_Y, -4);
  scene.add(floor);

  const loader = new THREE.TextureLoader();
  const textures = {};
  const screenEntries = Object.entries(SCREENS);
  function assignTexture(key, texture) {
    texture.colorSpace = THREE.NoColorSpace;
    texture.anisotropy = maxAnisotropy;
    texture.userData.aspect = texture.image.width / texture.image.height;
    textures[key] = texture;
  }
  function loadScreens(i) {
    if (i >= screenEntries.length) return;
    const [key, definition] = screenEntries[i];
    const attempt = (n) =>
      loader.load(
        definition.src,
        (texture) => {
          assignTexture(key, texture);
          loadScreens(i + 1);
        },
        undefined,
        () => {
          if (n < 3) window.setTimeout(() => attempt(n + 1), 400);
          else loadScreens(i + 1);
        }
      );
    attempt(0);
  }
  loadScreens(0);

  const heroCanvas = document.createElement('canvas');
  heroCanvas.width = 1179;
  heroCanvas.height = 2556;
  const heroContext = heroCanvas.getContext('2d');
  const heroTexture = new THREE.CanvasTexture(heroCanvas);
  heroTexture.colorSpace = THREE.NoColorSpace;
  heroTexture.anisotropy = maxAnisotropy;
  heroTexture.userData.aspect = heroCanvas.width / heroCanvas.height;
  textures.hero = heroTexture;
  const heroAnimation = { active: false, time: 0, phase: '', seconds: 0, lastDraw: -1, cycle: -1, target: '' };
  const heroImages = {};
  const heroImagePaths = {
    heroOff: 'assets/screen-off.png',
    heroOffLight: 'assets/screen-off-light.png',
    heroConnecting: 'assets/screen-connecting.png',
    heroConnectingLight: 'assets/screen-connecting-light.png',
    heroOn: 'assets/screen-hero-on.png?v=20261216-1',
    heroOnLight: 'assets/screen-hero-on-light.png?v=20261216-1',
  };
  Object.entries(heroImagePaths).forEach(([key, src]) => {
    const image = new Image();
    image.onload = () => {
      const texture = new THREE.Texture(image);
      texture.colorSpace = THREE.NoColorSpace;
      texture.anisotropy = maxAnisotropy;
      texture.userData.aspect = image.width / image.height;
      texture.needsUpdate = true;
      textures[key] = texture;
      heroImages[key] = image;
      if (key === 'heroOn' || key === 'heroOnLight') drawHeroScreen(true);
    };
    image.src = src;
  });

  function drawHeroScreen(force) {
    if (!heroImages.heroOn || !heroImages.heroOnLight) return;
    const seconds = heroAnimation.seconds;
    if (!force && heroAnimation.lastDraw === seconds) return;
    heroAnimation.lastDraw = seconds;
    const base = lightTheme ? heroImages.heroOnLight : heroImages.heroOn;
    heroContext.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
    heroContext.drawImage(base, 0, 0, heroCanvas.width, heroCanvas.height);
    const scale = heroCanvas.width / 1179;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const remainder = seconds % 60;
    const timer = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
    heroContext.fillStyle = lightTheme ? '#ECEDF5' : '#0B0D14';
    heroContext.fillRect(280 * scale, 337 * scale, 620 * scale, 168 * scale);
    heroContext.fillStyle = lightTheme ? '#141626' : '#F2F3F7';
    heroContext.font = `600 ${132 * scale}px Inter, sans-serif`;
    heroContext.textAlign = 'center';
    heroContext.textBaseline = 'middle';
    heroContext.fillText(timer, 590 * scale, 419 * scale);
    heroTexture.needsUpdate = true;
  }

  function updateHero(delta) {
    if (!heroAnimation.active) return;
    heroAnimation.time += delta;
    const cycleLength = 15;
    const time = heroAnimation.time % cycleLength;
    const cycle = Math.floor(heroAnimation.time / cycleLength);
    const target = time < 3 ? (lightTheme ? 'heroOffLight' : 'heroOff') : time < 7 ? (lightTheme ? 'heroConnectingLight' : 'heroConnecting') : 'heroOn';
    heroAnimation.seconds = time < 7 ? 0 : Math.floor(time - 7);
    if (heroAnimation.target !== target || heroAnimation.cycle !== cycle) {
      heroAnimation.target = target;
      heroAnimation.cycle = cycle;
      setScreen(target);
    }
    if (target === 'heroOn') drawHeroScreen(false);
  }

  const device = new THREE.Group();
  scene.add(device);

  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x565b73, metalness: 1, roughness: 0.3, envMapIntensity: 1.5 });
  const glassMaterial = new THREE.MeshStandardMaterial({ color: 0x05060b, metalness: 0.2, roughness: 0.08, envMapIntensity: 1.8 });
  const rearMaterial = new THREE.MeshStandardMaterial({ color: 0x242a3d, metalness: 0.62, roughness: 0.34, envMapIntensity: 1.3 });
  const cameraBumpMaterial = new THREE.MeshStandardMaterial({ color: 0x161b2b, metalness: 0.7, roughness: 0.28, envMapIntensity: 1.2 });
  const lensRingMaterial = new THREE.MeshStandardMaterial({ color: 0x70778f, metalness: 0.92, roughness: 0.22, envMapIntensity: 1.5 });
  const lensMaterial = new THREE.MeshStandardMaterial({ color: 0x050914, metalness: 0.35, roughness: 0.24, envMapIntensity: 0.7 });
  const flashMaterial = new THREE.MeshStandardMaterial({ color: 0xffe4a1, emissive: 0x5a431a, emissiveIntensity: 0.35, metalness: 0.1, roughness: 0.3 });
  const portMaterial = new THREE.MeshStandardMaterial({ color: 0x020308, metalness: 0.1, roughness: 0.75 });
  const portRimMaterial = new THREE.MeshStandardMaterial({ color: 0x454c61, metalness: 0.8, roughness: 0.38 });
  const screenUniforms = {
    texA: { value: null },
    texB: { value: null },
    aspectA: { value: 1 },
    aspectB: { value: 1 },
    screenAspect: { value: 1 },
    progress: { value: 1 },
    sheen: { value: new THREE.Vector2(0.5, 0.7) },
  };
  const screenMaterial = new THREE.ShaderMaterial({
    uniforms: screenUniforms,
    toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'uniform sampler2D texA;',
      'uniform sampler2D texB;',
      'uniform float aspectA;',
      'uniform float aspectB;',
      'uniform float screenAspect;',
      'uniform float progress;',
      'uniform vec2 sheen;',
      'varying vec2 vUv;',
      'vec3 sampleScreen(sampler2D tex, float imgAspect, vec2 uv) {',
      '  vec2 fit = vec2(max(1.0, screenAspect / imgAspect), max(1.0, imgAspect / screenAspect));',
      '  vec2 t = clamp((uv - 0.5) * fit + 0.5, 0.0, 1.0);',
      '  return texture2D(tex, t).rgb;',
      '}',
      'void main() {',
      '  float blend = progress * progress * (3.0 - 2.0 * progress);',
      '  vec3 colorA = sampleScreen(texA, aspectA, vUv);',
      '  vec3 colorB = sampleScreen(texB, aspectB, vUv);',
      '  vec3 color = mix(colorA, colorB, blend);',
      '  float glow = 1.0 - smoothstep(0.0, 0.55, length((vUv - sheen) * vec2(1.0, screenAspect)));',
      '  color += vec3(0.075) * glow * glow;',
      '  color *= 1.0 - 0.08 * sin(progress * 3.14159265);',
      '  gl_FragColor = vec4(color, 1.0);',
      '}',
    ].join('\n'),
  });

  const frameMesh = new THREE.Mesh(new THREE.BufferGeometry(), frameMaterial);
  const glassMesh = new THREE.Mesh(new THREE.BufferGeometry(), glassMaterial);
  const screenMesh = new THREE.Mesh(new THREE.BufferGeometry(), screenMaterial);
  const cameraDot = new THREE.Mesh(new THREE.CircleGeometry(0.034, 24), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  const buttonA = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.05), frameMaterial);
  const buttonB = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.05), frameMaterial);
  const rearMesh = new THREE.Mesh(new THREE.BufferGeometry(), rearMaterial);
  const cameraModule = new THREE.Group();
  const cameraBump = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(0.44, 0.62, 0.12), { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 }), cameraBumpMaterial);
  cameraModule.add(cameraBump);
  const cameraLenses = [];
  [-0.14, 0.14].forEach((y) => {
    const lens = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 0.028, 40), lensRingMaterial);
    ring.rotation.x = Math.PI / 2;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.031, 40), lensMaterial);
    glass.rotation.x = Math.PI / 2;
    glass.position.z = -0.008;
    lens.add(ring, glass);
    lens.position.set(0, y, -0.052);
    cameraModule.add(lens);
    cameraLenses.push(lens);
  });
  const flash = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 24), flashMaterial);
  flash.rotation.x = Math.PI / 2;
  flash.position.set(0.13, 0.02, -0.045);
  cameraModule.add(flash);
  const bottomDetails = new THREE.Group();
  const tabletBottomDetails = bottomDetails.clone(true);
  const usbPort = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(0.24, 0.072, 0.032), { depth: 0.012, bevelEnabled: false, curveSegments: 8 }), portMaterial);
  const usbRim = new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRectShape(0.27, 0.086, 0.04), { depth: 0.005, bevelEnabled: false, curveSegments: 8 }), portRimMaterial);
  usbRim.position.z = 0.006;
  usbPort.position.z = -0.004;
  bottomDetails.add(usbRim, usbPort);
  const speakerGeometry = new THREE.CylinderGeometry(0.012, 0.012, 0.008, 12);
  [-0.42, 0.42].forEach((center) => {
    for (let i = 0; i < 5; i += 1) {
      const hole = new THREE.Mesh(speakerGeometry, portMaterial);
      hole.rotation.x = Math.PI / 2;
      hole.position.set(center + (i - 2) * 0.043, 0, 0);
      bottomDetails.add(hole);
    }
  });
  const stand = new THREE.Group();
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.06), frameMaterial);
  neck.position.set(0, -0.12, 0);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.46), frameMaterial);
  base.position.set(0, -0.265, 0.05);
  stand.add(neck);
  stand.add(base);
  device.add(frameMesh, rearMesh, glassMesh, screenMesh, cameraDot, buttonA, buttonB, cameraModule, bottomDetails, tabletBottomDetails, stand);

  const weights = { phone: 1, tablet: 0, tv: 0 };
  const typeAnim = { from: { ...weights }, to: { ...weights }, t: 1 };
  const params = { ...TYPES.phone };
  const built = { w: -1, h: -1, depth: -1, radius: -1, bezel: -1 };
  let screenAspect = 1;
  let targetType = 'phone';
  let desiredScreen = 'on';
  const screenAnim = { from: 'on', to: 'on', t: 1 };
  const fits = { phone: 1, tablet: 1, tv: 1 };
  const pose = { from: null, to: null, t: 1, swing: 0, tilt: 0, arc: 0, roll: 0, depth: 0, cross: 0 };
  const current = { x: 0, y: 0, rotX: 0, rotY: 0, rotZ: 0, scale: 1 };
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0, hover: 0, targetHover: 0 };
  const cycle = { mode: null, timer: 0, step: 0, manual: false };
  const auraColor = new THREE.Color(COLOR_PRIMARY);
  const tempColor = new THREE.Color();
  let lastSide = 0;
  let boost = 0;
  let mouseSway = 0;
  let mouseSwayTarget = 0;
  let lastMouseX = null;
  let lastMouseTime = 0;

  function syncDom() {
    document.querySelectorAll('[data-device]').forEach((element) => {
      element.classList.toggle('is-current', element.dataset.device === targetType);
    });
    document.querySelectorAll('[data-screen]').forEach((element) => {
      element.classList.toggle('is-current', element.dataset.screen === desiredScreen);
    });
  }

  function setType(type, instant) {
    if (type === targetType) return;
    typeAnim.from = { ...weights };
    typeAnim.to = { phone: 0, tablet: 0, tv: 0 };
    typeAnim.to[type] = 1;
    typeAnim.t = instant ? 1 : 0;
    targetType = type;
    syncDom();
  }

  function setScreen(key, instant) {
    desiredScreen = key;
    if (instant) {
      screenAnim.from = key;
      screenAnim.to = key;
      screenAnim.t = 1;
    }
    syncDom();
  }

  document.querySelectorAll('.device-list [data-device]').forEach((element) => {
    const select = () => {
      cycle.manual = true;
      const type = element.dataset.device;
      const state = CYCLE_TYPES.find(([name]) => name === type);
      setType(type);
      setScreen(state ? state[1] : 'off');
    };
    element.addEventListener('click', select);
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        select();
      }
    });
  });

  document.querySelectorAll('.screen-list [data-screen]').forEach((element) => {
    const select = () => {
      cycle.manual = true;
      setScreen(element.dataset.screen);
    };
    element.addEventListener('click', select);
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        select();
      }
    });
  });

  themeListeners.push((light) => {
    frameMaterial.color.setHex(light ? 0xb9bfd0 : 0x565b73);
    rearMaterial.color.setHex(light ? 0xc6ccdc : 0x242a3d);
    cameraBumpMaterial.color.setHex(light ? 0x939cb2 : 0x161b2b);
    floor.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    floor.material.color.setHex(light ? 0x7783a4 : 0xffffff);
    floor.material.opacity = light ? 0.22 : (window.innerWidth < 900 ? 0.07 : 0.17);
    floor.material.needsUpdate = true;
    particles.material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    particles.material.color.setHex(light ? COLOR_PRIMARY : 0xffffff);
    particles.material.opacity = light ? 0.95 : 0.55;
    particles.material.size = light ? 0.12 : 0.085;
    particles.material.needsUpdate = true;
    const positions = particleGeometry.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      positions[i * 3] = light ? 1.4 + Math.random() * 11.5 : (Math.random() * 2 - 1) * 13;
    }
    particleGeometry.attributes.position.needsUpdate = true;
    atmosphereClouds.forEach((cloud) => {
      cloud.material.opacity = light ? 0.82 : 0;
    });
    if (desiredScreen === 'hero') drawHeroScreen(true);
    screenAnim.t = 1;
    screenAnim.from = screenAnim.to;
    setScreen(desiredScreen);
  });

  function visibleHeight() {
    return 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAMERA_Z;
  }

  function measureSpace(i) {
    const slide = slides[i];
    const space = slide.querySelector('.slide-device-space');
    const slideRect = slide.getBoundingClientRect();
    const rect = space.getBoundingClientRect();
    const perPixel = visibleHeight() / window.innerHeight;
    const centerY = rect.top - slideRect.top + rect.height / 2;
    return {
      x: (rect.left + rect.width / 2 - window.innerWidth / 2) * perPixel,
      y: (window.innerHeight / 2 - centerY) * perPixel,
      w: rect.width * perPixel,
      h: rect.height * perPixel,
    };
  }

  function fitFor(type, space) {
    const definition = TYPES[type];
    const totalHeight = definition.h + definition.stand * 0.3;
    return Math.min((space.h * 0.92) / totalHeight, (space.w * 0.94) / definition.w);
  }

  function targetPose(space) {
    const side = space.x >= 0 ? 1 : -1;
    const narrow = window.innerWidth < 900;
    return { x: space.x, y: space.y, rotX: 0.05, rotY: -side * (narrow ? 0.18 : 0.34), rotZ: side * 0.015 };
  }

  function updateGeometry() {
    if (
      Math.abs(params.w - built.w) < 0.0015 &&
      Math.abs(params.h - built.h) < 0.0015 &&
      Math.abs(params.depth - built.depth) < 0.0015 &&
      Math.abs(params.radius - built.radius) < 0.0015 &&
      Math.abs(params.bezel - built.bezel) < 0.0015
    ) {
      return;
    }
    built.w = params.w;
    built.h = params.h;
    built.depth = params.depth;
    built.radius = params.radius;
    built.bezel = params.bezel;
    frameMesh.geometry.dispose();
    frameMesh.geometry = extrudeRounded(params.w, params.h, params.radius, params.depth);
    rearMesh.geometry.dispose();
    rearMesh.geometry = shapeRounded(params.w - 0.035, params.h - 0.035, Math.max(0.012, params.radius - 0.02));
    glassMesh.geometry.dispose();
    glassMesh.geometry = shapeRounded(params.w - 0.05, params.h - 0.05, Math.max(0.012, params.radius - 0.025));
    const screenWidth = params.w - params.bezel * 2;
    const screenHeight = params.h - params.bezel * 2;
    screenMesh.geometry.dispose();
    screenMesh.geometry = shapeRounded(screenWidth, screenHeight, Math.max(0.012, params.radius - params.bezel * 0.85));
    screenAspect = screenWidth / screenHeight;
  }

  function onSlide(i, previous) {
    const slide = slides[i];
    const space = measureSpace(i);
    TYPE_NAMES.forEach((name) => {
      fits[name] = fitFor(name, space);
    });
    const target = targetPose(space);
    const side = target.x >= 0 ? 1 : -1;
    const first = previous === null || previous === undefined;
    const crossing = side !== lastSide;
    pose.from = first ? { ...target } : { x: current.x, y: current.y, rotX: current.rotX, rotY: current.rotY, rotZ: current.rotZ };
    pose.to = target;
    pose.t = first ? 1 : 0;
    pose.swing = first ? 0 : side * (crossing ? 0.38 : 0.16);
    pose.tilt = first ? 0 : crossing ? 0.12 : 0.06;
    pose.arc = first ? 0 : 0.85;
    pose.roll = first ? 0 : -side * 0.22;
    pose.depth = first ? 0 : 1.1;
    pose.cross = first ? 0 : Math.min(1.25, Math.abs(target.x - pose.from.x) * 0.4);
    lastSide = side;
    if (!first) boost = 1;
    cycle.mode = slide.dataset.cycle || null;
    cycle.timer = 0;
    cycle.step = 0;
    cycle.manual = false;
    heroAnimation.active = slide.dataset.screen === 'hero';
    if (heroAnimation.active) {
      heroAnimation.time = 0;
      heroAnimation.phase = '';
      heroAnimation.lastDraw = -1;
      heroAnimation.target = '';
      heroAnimation.cycle = -1;
      drawHeroScreen(true);
    }
    setType(slide.dataset.type || 'phone', first);
    setScreen(slide.dataset.screen || 'on', first);
    if (first) {
      current.scale = fits[targetType];
    }
  }

  function resize() {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    floor.material.opacity = lightTheme ? 0.22 : (window.innerWidth < 900 ? 0.07 : 0.17);
    const space = measureSpace(index);
    TYPE_NAMES.forEach((name) => {
      fits[name] = fitFor(name, space);
    });
    pose.to = targetPose(space);
    pose.from = { ...pose.to };
    pose.t = 1;
    pose.swing = 0;
    pose.tilt = 0;
    pose.arc = 0;
    pose.roll = 0;
    pose.depth = 0;
    pose.cross = 0;
  }
  resize();

  window.addEventListener('mousemove', (event) => {
    if (event.buttons !== 0) return;
    pointer.targetX = event.clientX / window.innerWidth * 2 - 1;
    pointer.targetY = event.clientY / window.innerHeight * 2 - 1;
    pointer.targetHover = 1;
  });
  document.documentElement.addEventListener('mouseleave', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    pointer.targetHover = 0;
  });
  window.addEventListener('blur', () => {
    pointer.targetX = 0;
    pointer.targetY = 0;
    pointer.targetHover = 0;
  });
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  let elapsed = 0;

  function tick() {
    const delta = Math.min(clock.getDelta(), 0.05);
    elapsed += delta;

    if (cycle.mode && !cycle.manual) {
      cycle.timer += delta;
      if (cycle.timer >= CYCLE_SECONDS) {
        cycle.timer = 0;
        cycle.step += 1;
        if (cycle.mode === 'types') {
          const [type, screen] = CYCLE_TYPES[cycle.step % CYCLE_TYPES.length];
          setType(type);
          setScreen(screen);
        } else {
          setScreen(CYCLE_SCREENS[cycle.step % CYCLE_SCREENS.length]);
        }
      }
    }

    if (typeAnim.t < 1) typeAnim.t = Math.min(1, typeAnim.t + delta / TYPE_SECONDS);
    const typeEase = easeInOutCubic(typeAnim.t);
    TYPE_NAMES.forEach((name) => {
      weights[name] = lerp(typeAnim.from[name], typeAnim.to[name], typeEase);
    });
    PARAM_KEYS.forEach((key) => {
      let value = 0;
      TYPE_NAMES.forEach((name) => {
        value += weights[name] * TYPES[name][key];
      });
      params[key] = value;
    });
    updateGeometry();

    const themedScreen = desiredScreen === 'heroConnecting' && lightTheme ? 'heroConnectingLight' : lightTheme && SCREENS[`${desiredScreen}Light`] ? `${desiredScreen}Light` : desiredScreen;
    const heroScreen = desiredScreen === 'heroOn' && lightTheme ? 'heroOnLight' : desiredScreen === 'heroOff' && lightTheme ? 'heroOffLight' : desiredScreen;
    const screenKey = themedScreen === desiredScreen ? heroScreen : themedScreen;
    if (screenKey !== screenAnim.to && screenAnim.t >= 1 && textures[screenKey] && textures[screenKey].image) {
      screenAnim.from = screenAnim.to;
      screenAnim.to = screenKey;
      screenAnim.t = 0;
    }
    if (screenAnim.t < 1) screenAnim.t = Math.min(1, screenAnim.t + delta / SCREEN_SECONDS);
    updateHero(delta);

    if (pose.t < 1) pose.t = Math.min(1, pose.t + delta / POSE_SECONDS);
    const poseEase = easeInOutCubic(pose.t);
    const bump = Math.sin(Math.PI * pose.t);
    const travel = Math.sin(Math.PI * pose.t);
    current.x = lerp(pose.from.x, pose.to.x, poseEase) * (1 - pose.cross * travel);
    current.y = lerp(pose.from.y, pose.to.y, poseEase) + pose.arc * travel;
    current.rotX = lerp(pose.from.rotX, pose.to.rotX, poseEase);
    current.rotY = lerp(pose.from.rotY, pose.to.rotY, poseEase);
    current.rotZ = lerp(pose.from.rotZ, pose.to.rotZ, poseEase);

    let scaleTarget = 0;
    TYPE_NAMES.forEach((name) => {
      scaleTarget += weights[name] * fits[name];
    });
    current.scale += (scaleTarget - current.scale) * (1 - Math.exp(-delta * 7));

    const follow = 1 - Math.exp(-delta * 5);
    pointer.x += (pointer.targetX - pointer.x) * follow;
    pointer.y += (pointer.targetY - pointer.y) * follow;
    pointer.hover += (pointer.targetHover - pointer.hover) * (1 - Math.exp(-delta * 2.5));

    mouseSwayTarget *= Math.exp(-delta * 2.5);
    mouseSway += (mouseSwayTarget - mouseSway) * (1 - Math.exp(-delta * 8));
    const swayY = Math.sin(elapsed * 0.62) * 0.1;
    const swayX = Math.sin(elapsed * 0.48 + 0.6) * 0.045;
    const swayZ = Math.sin(elapsed * 0.55 + 1.1) * 0.055;
    const rotationY = current.rotY + pose.swing * bump + swayY + pointer.x * 1.1 * pointer.hover;
    const rotationX = current.rotX + pose.tilt * bump + swayX + pointer.y * 0.12 * pointer.hover;
    device.position.set(current.x + pointer.x * 0.22 * pointer.hover, current.y + Math.sin(elapsed * 0.8) * 0.085 - pointer.y * 0.08 * pointer.hover, pose.depth * travel);
    device.rotation.set(rotationX, rotationY, current.rotZ + pose.roll * bump + swayZ + pointer.x * 0.16 * pointer.hover + mouseSway * 0.055);
    device.scale.setScalar(current.scale * (1 - 0.22 * bump));

    const front = params.depth / 2;
    rearMesh.position.z = -front - 0.002;
    cameraModule.position.set(-params.w / 2 + 0.37, params.h / 2 - 0.4, -front - 0.015);
    cameraModule.visible = params.cam > 0.02;
    bottomDetails.position.set(0, -params.h / 2 - 0.004, 0);
    bottomDetails.rotation.x = -Math.PI / 2;
    bottomDetails.visible = params.buttons > 0.02;
    tabletBottomDetails.visible = weights.tablet > 0.02;
    tabletBottomDetails.position.set(-params.w / 2 - 0.004, 0, 0);
    tabletBottomDetails.rotation.set(0, -Math.PI / 2, 0);
    glassMesh.position.z = front + 0.001;
    screenMesh.position.z = front + 0.003;
    cameraDot.position.set(0, params.h / 2 - params.bezel - 0.1, front + 0.007);
    cameraDot.scale.setScalar(Math.max(0.001, params.cam));
    cameraDot.visible = params.cam > 0.02;
    buttonA.position.set(params.w / 2 + 0.004, params.h * 0.2, 0);
    buttonB.position.set(params.w / 2 + 0.004, params.h * 0.33, 0);
    buttonA.scale.setScalar(Math.max(0.001, params.buttons));
    buttonB.scale.setScalar(Math.max(0.001, params.buttons));
    buttonA.visible = params.buttons > 0.02;
    buttonB.visible = params.buttons > 0.02;
    stand.position.set(0, -params.h / 2 + 0.012, -params.depth / 2 + 0.03);
    const standGrow = Math.min(1, Math.max(0.001, params.stand * 1.6));
    stand.scale.set(standGrow, Math.max(0.001, params.stand), standGrow);
    stand.visible = params.stand > 0.01;

    const fromTexture = textures[screenAnim.from];
    const toTexture = textures[screenAnim.to];
    const screenReady = !!(fromTexture && fromTexture.image && toTexture && toTexture.image);
    screenMesh.visible = screenReady;
    if (screenReady) {
      screenUniforms.texA.value = fromTexture;
      screenUniforms.texB.value = toTexture;
      screenUniforms.aspectA.value = fromTexture.userData.aspect;
      screenUniforms.aspectB.value = toTexture.userData.aspect;
      screenUniforms.screenAspect.value = screenAspect;
      screenUniforms.progress.value = easeInOutCubic(screenAnim.t);
    }
    screenUniforms.sheen.value.set(Math.max(0.1, Math.min(0.9, 0.5 + rotationY * 0.9)), 0.7);

    const auraTarget = SCREENS[screenAnim.to] ? SCREENS[screenAnim.to].aura : COLOR_PRIMARY;
    auraColor.lerp(tempColor.setHex(auraTarget), 1 - Math.exp(-delta * 3));
    rimLight.color.copy(auraColor).lerp(tempColor.setHex(COLOR_CYAN), 0.28);
    fillLight.color.copy(auraColor);
    rimLight.intensity = 0.95 + Math.sin(elapsed * 0.4) * 0.08;

    particles.rotation.y = Math.sin(elapsed * 0.035) * 0.055;
    particles.rotation.x = Math.cos(elapsed * 0.028) * 0.035;
    atmosphereClouds.forEach((cloud, i) => {
      cloud.position.x = [-5, 5, 0][i] + Math.sin(elapsed * 0.035 + i * 1.7) * 0.8;
      cloud.material.rotation = Math.sin(elapsed * 0.02 + i) * 0.025;
    });

    boost += (0 - boost) * (1 - Math.exp(-delta * 2.2));
    const positions = particleGeometry.attributes.position.array;
    const speed = 0.55 * (1 + boost * 16);
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      let z = positions[i * 3 + 2] + delta * speed;
      if (z > PARTICLE_NEAR) z -= PARTICLE_SPAN;
      positions[i * 3 + 2] = z;
    }
    particleGeometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  slideListeners.push(onSlide);
  onSlide(index, null);
  themeListeners.forEach((listener) => listener(lightTheme));
  renderer.setAnimationLoop(tick);
  document.addEventListener('visibilitychange', () => {
    renderer.setAnimationLoop(document.hidden ? null : tick);
    if (!document.hidden) clock.getDelta();
  });
}

const purchaseDialog = document.getElementById('purchase-dialog');
if (purchaseDialog) {
  const purchaseForm = document.getElementById('purchase-form');
  const purchaseEmail = document.getElementById('purchase-email');
  const purchaseClose = document.getElementById('purchase-close');
  const purchasePlan = document.getElementById('purchase-plan');
  const purchasePrice = document.getElementById('purchase-price');
  const purchaseStatus = document.getElementById('purchase-status');

  function openPurchase(button) {
    purchasePlan.textContent = button.dataset.title;
    purchasePrice.textContent = button.dataset.price;
    purchaseDialog.dataset.plan = button.dataset.plan;
    purchaseDialog.dataset.price = button.dataset.price;
    purchaseForm.reset();
    purchaseStatus.hidden = true;
    purchaseDialog.showModal();
    window.requestAnimationFrame(() => purchaseEmail.focus());
  }

  document.querySelectorAll('.price-buy').forEach((button) => {
    button.addEventListener('click', () => openPurchase(button));
  });

  purchaseClose.addEventListener('click', () => purchaseDialog.close());

  purchaseDialog.addEventListener('click', (event) => {
    if (event.target === purchaseDialog) purchaseDialog.close();
  });

  purchaseForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!purchaseForm.reportValidity()) return;
    purchaseStatus.hidden = false;
  });

  const requestedPlan = new URLSearchParams(window.location.search).get('plan');
  if (requestedPlan) {
    const planButton = document.querySelector(`.price-buy[data-plan="${requestedPlan}"]`);
    if (planButton) window.requestAnimationFrame(() => openPurchase(planButton));
  }
}
