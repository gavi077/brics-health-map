import { GlobeScene } from './globe-scene.js';

const assets = new URL('../../assets/health-globe-logo/', import.meta.url);
const instances = new WeakMap();
const turn = 2 * Math.PI;
const defaults = Object.freeze({
  size: null,             // CSS --logo-size, по умолчанию 50mm
  rotationSeconds: 60,    // длительность одного оборота в секундах
  hands: true,
  energy: true,
  pulse: true,
  leaves: true,
  clouds: true,
  cloudFlashes: true,
  autoplay: true,
});

function rotationSeconds(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    throw new RangeError('Длительность оборота должна быть положительным числом.');
  }
  return seconds;
}

function imageLayer(kind, name) {
  const image = new Image();
  image.className = 'hgl-logo__layer hgl-logo__' + kind;
  image.setAttribute('aria-hidden', 'true');
  image.alt = '';
  image.draggable = false;
  image.src = new URL(name, assets).href;
  return image;
}

class HealthGlobeLogo {
  constructor(element, configuration) {
    this.element = element;
    this.config = { ...defaults, ...configuration };
    this.config.rotationSeconds = rotationSeconds(this.config.rotationSeconds);
    this.angle = 0;
    this.elapsed = 0;
    this.visible = !('IntersectionObserver' in window);
    this.requested = this.config.autoplay;
    this.frame = null;
    this.lastFrame = null;
    this.motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.onVisibility = () => this.update();
    this.onMotionChange = () => this.update();
    this.onResize = () => {
      if (this.ready && this.frame === null && this.visible && !document.hidden && !this.motion.matches) this.draw();
    };
    this.tick = timestamp => this.animate(timestamp);

    element.classList.add('hgl-logo');
    if (!element.hasAttribute('role')) element.setAttribute('role', 'img');
    if (!element.hasAttribute('aria-label') && !element.hasAttribute('aria-labelledby')) {
      element.setAttribute('aria-label', 'BRICS Health Map');
    }
    element.dataset.hglState = 'static';
    this.poster = element.querySelector('.hgl-logo__poster');
    if (!this.poster) {
      this.poster = imageLayer('poster', 'poster.webp');
      element.append(this.poster);
    }
    if (this.config.size !== null) this.setSize(this.config.size);
    this.setEffects();
    this.intersection = this.visible ? null : new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.update();
    });
    this.intersection?.observe(element);
    this.resize = 'ResizeObserver' in window ? new ResizeObserver(this.onResize) : null;
    this.resize?.observe(element);
    if (!this.resize) window.addEventListener('resize', this.onResize);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.motion.addEventListener('change', this.onMotionChange);
    this.update();
  }

  setEffects() {
    for (const effect of ['hands', 'energy', 'leaves']) {
      this.element.toggleAttribute('data-hgl-' + effect, Boolean(this.config[effect]));
    }
  }

  async prepare() {
    try {
      this.animation = document.createElement('span');
      this.animation.className = 'hgl-logo__animation';
      this.animation.setAttribute('aria-hidden', 'true');
      this.canvas = document.createElement('canvas');
      this.canvas.setAttribute('aria-hidden', 'true');
      this.canvas.className = 'hgl-logo__layer hgl-logo__sphere';
      this.canvas.addEventListener('webglcontextlost', () => {
        if (!this.destroyed && !this.failed) this.fallback(new Error('Контекст WebGL потерян.'));
      }, { once: true });
      const layers = [
        imageLayer('frame', 'hands-and-orbit.webp'),
        imageLayer('leaves', 'leaves.webp'),
        imageLayer('hand-light', 'hand-light.webp'),
        imageLayer('orbit-light', 'orbit-light.webp'),
      ];
      this.animation.append(this.canvas, ...layers);
      this.element.append(this.animation);
      this.scene = new GlobeScene(this.canvas, this.config);
      const layerReady = layers.map(layer => layer.decode());
      const [prepared] = await Promise.all([this.scene.prepare(), ...layerReady]);
      if (this.destroyed || this.failed) return;
      if (!prepared) {
        this.fallback();
        return;
      }
      this.ready = true;
      this.update();
    } catch (error) {
      if (!this.destroyed && !this.failed) this.fallback(error);
    }
  }

  draw() {
    this.scene.resize(this.element.getBoundingClientRect().width);
    this.scene.draw(this.angle, this.elapsed);
    this.element.dataset.hglState = 'animated';
  }

  update() {
    if (this.destroyed || this.failed) return;
    if (this.motion.matches) this.element.dataset.hglState = 'static';

    if (!this.requested || document.hidden || !this.visible || this.motion.matches) {
      this.stopFrames();
      return;
    }

    if (!this.scene) {
      void this.prepare();
      return;
    }
    if (!this.ready || this.frame !== null) return;

    this.element.setAttribute('data-hgl-playing', '');
    this.frame = requestAnimationFrame(this.tick);
  }

  animate(timestamp) {
    if (this.lastFrame !== null) {
      const delta = Math.min((timestamp - this.lastFrame) / 1000, .1);
      this.elapsed += delta;
      this.angle = (this.angle + delta / this.config.rotationSeconds * turn) % turn;
    }
    this.lastFrame = timestamp;
    this.draw();
    this.frame = requestAnimationFrame(this.tick);
  }

  stopFrames() {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.lastFrame = null;
    this.element.removeAttribute('data-hgl-playing');
  }

  fallback(error) {
    this.error = error;
    this.failed = true;
    this.ready = false;
    this.stopFrames();
    this.animation?.remove();
    this.element.dataset.hglState = 'static';
    this.scene?.destroy();
  }

  start() {
    this.requested = true;
    this.update();
    return this;
  }

  pause() {
    this.requested = false;
    this.update();
    return this;
  }

  resume() {
    return this.start();
  }

  setSize(size) {
    if (typeof size === 'number' && (!Number.isFinite(size) || size <= 0)) {
      throw new RangeError('Размер должен быть положительным числом.');
    }
    const cssSize = typeof size === 'number' ? size + 'px' : size;
    if (typeof cssSize !== 'string' || !CSS.supports('inline-size', cssSize)) {
      throw new TypeError('Укажите размер в CSS-единицах, например 40mm.');
    }
    this.config.size = cssSize;
    this.element.style.setProperty('--logo-size', cssSize);
    return this;
  }

  setRotationSpeed(secondsPerTurn) {
    this.config.rotationSeconds = rotationSeconds(secondsPerTurn);
    return this;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopFrames();
    this.intersection?.disconnect();
    this.resize?.disconnect();
    if (!this.resize) window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.motion.removeEventListener('change', this.onMotionChange);
    this.animation?.remove();
    this.element.dataset.hglState = 'static';
    this.scene?.destroy();
    instances.delete(this.element);
  }
}

export function mountHealthGlobeLogo(element, configuration = {}) {
  if (!instances.has(element)) {
    instances.set(element, new HealthGlobeLogo(element, configuration));
  }
  return instances.get(element);
}
