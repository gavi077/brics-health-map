const turn = 2 * Math.PI;
const textureDirectory = new URL('../../assets/health-globe-logo/', import.meta.url);
const textureFiles = ['lights.png', 'clouds.jpg'];

const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vImage;
  void main() {
    vImage = (aPosition * vec2(.5, -.5) + .5) * 1254.0;
    gl_Position = vec4(aPosition, 0., 1.);
  }
`;

const fragmentSource = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif

  varying vec2 vImage;
  uniform sampler2D uEarth;
  uniform sampler2D uLights;
  uniform sampler2D uClouds;
  uniform mat3 uViewToWorld;
  uniform vec2 uRotation;
  uniform float uCloudDrift;
  uniform float uCloudAmount;
  uniform vec4 uFlash;
  uniform float uShimmer;
  uniform float uPulse;
  uniform float uPixel;
  const float PI = 3.14159265359;
  const vec2 center = vec2(613., 624.);
  const vec2 radius = vec2(392., 394.);

  vec3 geographic(vec3 view) {
    vec3 world = uViewToWorld * view;
    return vec3(world.x * uRotation.x - world.z * uRotation.y,
                world.y,
                world.x * uRotation.y + world.z * uRotation.x);
  }

  vec2 coordinates(vec3 surface) {
    float longitude = atan(surface.x, surface.z);
    float latitude = asin(clamp(surface.y, -1., 1.));
    return vec2(.5 + longitude / (2. * PI), .5 - latitude / PI);
  }

  // Mip gradients follow the shortest path across the date line.
  vec3 sampleMap(sampler2D map, vec2 uv) {
    #ifdef HGL_TEXTURE_GRADIENTS
    vec2 dx = dFdx(uv);
    vec2 dy = dFdy(uv);
    dx.x -= floor(dx.x + .5);
    dy.x -= floor(dy.x + .5);
    return texture2DGradEXT(map, uv, dx, dy).rgb;
    #else
    return texture2D(map, uv).rgb;
    #endif
  }

  void main() {
    vec2 xy = (vImage - center) / radius * vec2(1., -1.);
    float distance = length(xy);
    float z = sqrt(max(1. - dot(xy, xy), 0.));
    vec3 view = vec3(xy, z);
    vec2 uv = coordinates(geographic(view));

    vec3 ground = sampleMap(uEarth, uv);
    vec3 lights = sampleMap(uLights, uv);
    float sun = max(dot(view, vec3(-.25, .48, .84)), 0.);
    float falloff = .58 + .43 * sun;
    vec3 color = ground * falloff;
    float horizon = pow(1. - z, 3.);
    color += vec3(.024, .36, .44) * horizon * (.81 + .19 * sun);

    // Three independent masks for city clusters, short arcs and anchor glows.
    float twinkle = 1. + uShimmer * sin(uv.x * (2. * PI * 19.) + uv.y * 22.);
    float glow = (lights.r * .66 + lights.g * .48 + lights.b * .93)
                 * twinkle * smoothstep(.02, .38, z);
    color += vec3(1., .68, .18) * glow * (1. - color * .26);
    color += vec3(.62, .48, .24) * pow(lights.b, 4.) * z * .49;

    // Sample a shallow cloud shell above the surface, rotating with the Earth.
    float cloudRadius = 1.012;
    vec3 cloudNormal = vec3(xy, sqrt(max(cloudRadius * cloudRadius - dot(xy, xy), 0.))) / cloudRadius;
    vec3 cloudWorld = geographic(cloudNormal);
    vec2 cloudUV = coordinates(cloudWorld) + vec2(uCloudDrift, 0.);
    float density = sampleMap(uClouds, cloudUV).r;
    float cloud = smoothstep(.12, .87, density) * uCloudAmount;
    color = mix(color, vec3(.64, .83, .84), cloud * (.63 + .32 * sun));
    float flash = smoothstep(.996, .99996, dot(cloudWorld, uFlash.xyz));
    color += vec3(.61, .8, 1.) * flash * cloud * uFlash.w * smoothstep(.08, .42, z);

    vec2 pulseOffset = (vImage - vec2(590., 578.)) / vec2(92., 87.);
    color += vec3(.071, .044, .014) * uPulse * exp(-dot(pulseOffset, pulseOffset));

    // Analytic coverage keeps the transparent limb smooth at every size.
    float alpha = 1. - smoothstep(1. - uPixel, 1. + uPixel, distance);
    color = clamp(color, 0., 1.);
    color += .16 * color * (1. - color);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

function cameraMatrix(latitude, longitude, roll) {
  const lat = latitude * Math.PI / 180;
  const lon = longitude * Math.PI / 180;
  const angle = roll * Math.PI / 180;
  const east = [Math.cos(lon), 0, -Math.sin(lon)];
  const north = [-Math.sin(lat) * Math.sin(lon), Math.cos(lat), -Math.sin(lat) * Math.cos(lon)];
  const forward = [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const right = east.map((value, i) => value * Math.cos(angle) - north[i] * Math.sin(angle));
  const up = north.map((value, i) => value * Math.cos(angle) + east[i] * Math.sin(angle));
  return new Float32Array([...right, ...up, ...forward]);
}

const camera = cameraMatrix(16, 48, 1.2);
const flashIntervals = [17, 15, 21, 14, 19, 23, 16, 18];

function cloudThumbnail(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

function cloudLocation(thumbnail, angle, drift, seed) {
  let candidate;
  let best = -Infinity;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const { data, width, height } = thumbnail;
  // Search a few points well inside the visible hemisphere for an existing cloud.
  for (let index = 0; index < 18; index++) {
    const direction = index * 2.4 + seed;
    const radius = .28 + (index % 5) * .11;
    const x = Math.cos(direction) * radius;
    const y = Math.sin(direction) * radius;
    const z = Math.sqrt(1 - radius * radius);
    const wx = camera[0] * x + camera[3] * y + camera[6] * z;
    const sy = camera[1] * x + camera[4] * y + camera[7] * z;
    const wz = camera[2] * x + camera[5] * y + camera[8] * z;
    const sx = wx * cos - wz * sin;
    const sz = wx * sin + wz * cos;
    const u = .5 + Math.atan2(sx, sz) / turn + drift;
    const v = .5 - Math.asin(sy) / Math.PI;
    const indexX = Math.floor((u - Math.floor(u)) * width);
    const indexY = Math.floor(v * height);
    const density = data[(indexY * width + indexX) * 4] / 255;
    const score = density - radius * .15;
    if (score > best) {
      best = score;
      candidate = [sx, sy, sz];
    }
  }
  return candidate;
}

function peak(time, center, width) {
  return Math.exp(-Math.pow((time - center) / width, 2));
}

function loadImage(name) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Не удалось загрузить ' + name));
    image.src = new URL(name, textureDirectory).href;
  });
}

function compile(gl, kind, source) {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(error);
  }
  return shader;
}

export class GlobeScene {
  constructor(canvas, options) {
    this.canvas = canvas;
    this.options = options;
    this.gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!this.gl) throw new Error('WebGL недоступен.');
    this.resources = [];
    this.destroyed = false;
    this.flashIndex = 0;
    this.nextFlash = 9;
    this.flashUniform = new Float32Array(4);
  }

  async prepare() {
    const gl = this.gl;
    const compact = window.matchMedia('(max-width: 850px)').matches
      || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096;
    const earth = compact ? 'earth-2048.jpg' : 'earth.jpg';
    const images = await Promise.all([earth, ...textureFiles].map(loadImage));
    if (this.destroyed || gl.isContextLost()) return false;
    this.cloudThumbnail = cloudThumbnail(images[2]);
    const derivatives = gl.getExtension('OES_standard_derivatives');
    const gradientSampling = gl.getExtension('EXT_shader_texture_lod');
    const extensions = derivatives && gradientSampling
      ? '#extension GL_OES_standard_derivatives : enable\n' +
        '#extension GL_EXT_shader_texture_lod : enable\n#define HGL_TEXTURE_GRADIENTS\n'
      : '';
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
    this.resources.push(() => gl.deleteShader(vertex));
    const fragment = compile(gl, gl.FRAGMENT_SHADER, extensions + fragmentSource);
    this.resources.push(() => gl.deleteShader(fragment));
    const program = gl.createProgram();
    this.resources.push(() => gl.deleteProgram(program));
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    const quad = gl.createBuffer();
    this.resources.push(() => gl.deleteBuffer(quad));
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const textureNames = ['uEarth', 'uLights', 'uClouds'];
    for (const [unit, image] of images.entries()) {
      const texture = gl.createTexture();
      this.resources.push(() => gl.deleteTexture(texture));
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      let source = image;
      if (image.width > maxTextureSize) {
        source = document.createElement('canvas');
        source.width = maxTextureSize;
        source.height = maxTextureSize / 2;
        const context = source.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, source.width, source.height);
      }
      // RGB masks and textures have power-of-two dimensions for WebGL 1.
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program, textureNames[unit]), unit);
    }
    const names = ['uRotation', 'uCloudDrift', 'uCloudAmount', 'uFlash', 'uShimmer', 'uPulse', 'uPixel'];
    this.uniforms = Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)]));
    gl.uniformMatrix3fv(gl.getUniformLocation(program, 'uViewToWorld'), false, camera);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('Не удалось инициализировать текстуры WebGL.');
    return true;
  }

  resize(size) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    const pixels = Math.max(1, Math.min(896, Math.round(size * ratio)));
    if (this.canvas.width !== pixels || this.canvas.height !== pixels) {
      this.canvas.width = pixels;
      this.canvas.height = pixels;
    }
  }

  updateFlash(angle, seconds, drift) {
    const values = this.flashUniform;
    values[3] = 0;
    if (seconds > this.nextFlash + .55) {
      this.nextFlash = seconds + flashIntervals[this.flashIndex];
      this.flashIndex = (this.flashIndex + 1) % flashIntervals.length;
      this.flashAnchor = null;
    }
    if (!this.options.cloudFlashes || !this.options.clouds || seconds < this.nextFlash) return;
    if (!this.flashAnchor) {
      this.flashAnchor = cloudLocation(this.cloudThumbnail, angle, drift, this.flashIndex * .7);
      this.flashDrift = drift;
    }
    const [x, y, z] = this.flashAnchor;
    const cos = Math.cos((drift - this.flashDrift) * turn);
    const sin = Math.sin((drift - this.flashDrift) * turn);
    values[0] = x * cos - z * sin;
    values[1] = y;
    values[2] = z * cos + x * sin;
    const localTime = seconds - this.nextFlash;
    values[3] = .25 * (peak(localTime, .14, .045) + .44 * peak(localTime, .28, .065));
  }

  draw(angle, seconds) {
    const gl = this.gl;
    const { uRotation, uCloudDrift, uCloudAmount, uFlash, uShimmer, uPulse, uPixel } = this.uniforms;
    const drift = (seconds / 2100) % 1;
    this.updateFlash(angle, seconds, drift);
    const pixels = this.canvas.width;
    const scale = pixels / 1254;
    gl.viewport(0, 0, pixels, pixels);
    gl.enable(gl.SCISSOR_TEST);
    const left = Math.max(0, Math.floor(221 * scale) - 2);
    const bottom = Math.max(0, Math.floor(236 * scale) - 2);
    const right = Math.min(pixels, Math.ceil(1005 * scale) + 2);
    const top = Math.min(pixels, Math.ceil(1024 * scale) + 2);
    gl.scissor(left, bottom, right - left, top - bottom);
    gl.uniform2f(uRotation, Math.cos(angle), Math.sin(angle));
    gl.uniform1f(uPixel, 1.6 / this.canvas.width);
    gl.uniform1f(uCloudDrift, drift);
    gl.uniform1f(uCloudAmount, this.options.clouds ? .43 : 0);
    gl.uniform4fv(uFlash, this.flashUniform);
    gl.uniform1f(uShimmer, this.options.energy ? .08 * Math.sin(seconds * 1.7) : 0);
    const phase = seconds % 1.2;
    const pulse = peak(phase, .15, .062) + .61 * peak(phase, .35, .079);
    gl.uniform1f(uPulse, this.options.pulse ? pulse : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const release of this.resources.reverse()) release();
    this.resources.length = 0;
    if (!this.gl.isContextLost()) this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
