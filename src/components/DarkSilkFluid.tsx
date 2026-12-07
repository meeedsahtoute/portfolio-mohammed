"use client";

import { useEffect, useRef } from "react";

interface TextureFormatSpec {
  internalFormat: number;
  format: number;
  type: number;
  filtering: number;
}

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (unit: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

interface ProgramHandle {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  bind: () => void;
}

const BASE_VERTEX_SHADER = `
  precision highp float;
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;

  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const CLEAR_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;

  void main() {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const SPLAT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  uniform float isRing;

  void main() {
    vec2 p = vUv - point;
    p.x *= aspectRatio;
    float d2 = dot(p, p);
    float splat = exp(-d2 / radius);

    if (isRing > 0.5) {
      float d = sqrt(d2);
      float ringPos = sqrt(radius) * 1.45;
      float ring = exp(-pow(d - ringPos, 2.0) / (radius * 0.35));
      splat = mix(splat, ring, 0.72);
    }

    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat * color, 1.0);
  }
`;

const ADVECTION_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;

  void main() {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, clamp(coord, 0.001, 0.999));
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }
`;

const DIVERGENCE_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;

  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;

    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;

    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;

  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;

  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;

    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;

    vec2 vel = texture2D(uVelocity, vUv).xy;
    gl_FragColor = vec4(vel + force * dt, 0.0, 1.0);
  }
`;

const PRESSURE_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;

  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_SUBTRACT_SHADER = `
  precision mediump float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;

  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const DISPLAY_OBSIDIAN_SHADER = `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;

  void main() {
    vec3 cC = texture2D(uTexture, vUv).rgb;
    vec3 cL = texture2D(uTexture, vL).rgb;
    vec3 cR = texture2D(uTexture, vR).rgb;
    vec3 cT = texture2D(uTexture, vT).rgb;
    vec3 cB = texture2D(uTexture, vB).rgb;

    float hC = dot(cC, vec3(0.45, 0.35, 0.20));
    float hL = dot(cL, vec3(0.45, 0.35, 0.20));
    float hR = dot(cR, vec3(0.45, 0.35, 0.20));
    float hT = dot(cT, vec3(0.45, 0.35, 0.20));
    float hB = dot(cB, vec3(0.45, 0.35, 0.20));

    float dx = (hL - hR) * 6.5;
    float dy = (hB - hT) * 6.5;
    float slope = length(vec2(dx, dy));
    float energy = clamp(hC * 0.7 + slope * 1.45, 0.0, 1.0);

    if (energy < 0.002) {
      gl_FragColor = vec4(0.0);
      return;
    }

    vec3 N = normalize(vec3(dx, dy, 0.55));
    vec3 V = vec3(0.0, 0.0, 1.0);

    // Grazing Fresnel rim & dual specular highlights
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.8);
    vec3 L1 = normalize(vec3(0.65, 0.72, 0.45));
    vec3 L2 = normalize(vec3(-0.70, -0.55, 0.48));
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float specCyan = pow(max(dot(N, H1), 0.0), 42.0);
    float specPurple = pow(max(dot(N, H2), 0.0), 34.0);

    vec3 cyanTint = vec3(0.133, 0.827, 0.933);   // #22d3ee
    vec3 purpleTint = vec3(0.753, 0.518, 0.988); // #c084fc
    vec3 obsidianBase = vec3(0.015, 0.018, 0.032);

    float rimMix = clamp(0.5 + 0.5 * (N.x - N.y), 0.0, 1.0);
    vec3 rimColor = mix(purpleTint, cyanTint, rimMix);

    vec3 silkColor = obsidianBase * smoothstep(0.02, 0.45, hC);
    silkColor += rimColor * fresnel * 0.72;
    silkColor += cyanTint * specCyan * 0.95;
    silkColor += purpleTint * specPurple * 0.85;

    float alpha = clamp(
      smoothstep(0.005, 0.35, energy) * 0.14 +
      fresnel * 0.22 +
      (specCyan + specPurple) * 0.24,
      0.0,
      0.28
    );

    gl_FragColor = vec4(silkColor, alpha);
  }
`;

const SIM_RES = 128;
const DYE_RES = 512;
const PRESSURE_ITERATIONS = 18;
const CURL_STRENGTH = 18;
const VELOCITY_DISSIPATION = 1.45;
const DYE_DISSIPATION = 2.45; // Fades to pure dark stillness within ~1.8s
const IDLE_SLEEP_MS = 2600;

export default function DarkSilkFluid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotionQuery = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotionQuery?.matches) {
      return;
    }

    // Acquire WebGL2 first, fall back to WebGL1
    const contextAttrs: WebGLContextAttributes = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance",
    };

    const gl2 = canvas.getContext("webgl2", contextAttrs);
    const isWebGL2 = Boolean(gl2);
    const gl: WebGLRenderingContext | null =
      gl2 ??
      (canvas.getContext("webgl", contextAttrs) as WebGLRenderingContext | null);

    if (!gl) return;

    // Resolve HALF_FLOAT formats & filtering safely
    let halfFloatType: number;
    let supportLinearFiltering = false;

    if (isWebGL2 && gl2) {
      const colorFloatExt = gl2.getExtension("EXT_color_buffer_float");
      const colorHalfFloatExt = gl2.getExtension("EXT_color_buffer_half_float");
      if (!colorFloatExt && !colorHalfFloatExt) {
        return;
      }
      halfFloatType = gl2.HALF_FLOAT;
      supportLinearFiltering = true;
    } else {
      const halfFloatExt = gl.getExtension("OES_texture_half_float");
      const colorHalfFloatExt = gl.getExtension("EXT_color_buffer_half_float");
      if (!halfFloatExt || !colorHalfFloatExt) {
        return;
      }
      halfFloatType = halfFloatExt.HALF_FLOAT_OES;
      supportLinearFiltering = Boolean(
        gl.getExtension("OES_texture_half_float_linear")
      );
    }

    const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

    const testRenderFormat = (
      internalFormat: number,
      format: number,
      type: number
    ): TextureFormatSpec | null => {
      const tex = gl.createTexture();
      const fbo = gl.createFramebuffer();
      if (!tex || !fbo) return null;

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tex,
        0
      );
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);

      if (status !== gl.FRAMEBUFFER_COMPLETE) return null;
      return { internalFormat, format, type, filtering };
    };

    const rgbaFormat =
      isWebGL2 && gl2
        ? testRenderFormat(gl2.RGBA16F, gl.RGBA, halfFloatType)
        : testRenderFormat(gl.RGBA, gl.RGBA, halfFloatType);

    if (!rgbaFormat) return;

    const rgFormat =
      isWebGL2 && gl2
        ? testRenderFormat(gl2.RG16F, gl2.RG, halfFloatType) ?? rgbaFormat
        : rgbaFormat;

    const rFormat =
      isWebGL2 && gl2
        ? testRenderFormat(gl2.R16F, gl2.RED, halfFloatType) ?? rgbaFormat
        : rgbaFormat;

    const compileShader = (type: number, source: string): WebGLShader | null => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const baseVert = compileShader(gl.VERTEX_SHADER, BASE_VERTEX_SHADER);
    if (!baseVert) return;

    const createProgram = (fragSource: string): ProgramHandle | null => {
      const frag = compileShader(gl.FRAGMENT_SHADER, fragSource);
      if (!frag) return null;
      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(frag);
        return null;
      }
      gl.attachShader(program, baseVert);
      gl.attachShader(program, frag);
      gl.bindAttribLocation(program, 0, "aPosition");
      gl.linkProgram(program);
      gl.deleteShader(frag);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const uniformCount = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < uniformCount; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) {
          uniforms[info.name] = gl.getUniformLocation(program, info.name);
        }
      }

      return {
        program,
        uniforms,
        bind: () => gl.useProgram(program),
      };
    };

    const clearProg = createProgram(CLEAR_SHADER);
    const splatProg = createProgram(SPLAT_SHADER);
    const advectionProg = createProgram(ADVECTION_SHADER);
    const divergenceProg = createProgram(DIVERGENCE_SHADER);
    const curlProg = createProgram(CURL_SHADER);
    const vorticityProg = createProgram(VORTICITY_SHADER);
    const pressureProg = createProgram(PRESSURE_SHADER);
    const gradSubProg = createProgram(GRADIENT_SUBTRACT_SHADER);
    const displayProg = createProgram(DISPLAY_OBSIDIAN_SHADER);

    if (
      !clearProg ||
      !splatProg ||
      !advectionProg ||
      !divergenceProg ||
      !curlProg ||
      !vorticityProg ||
      !pressureProg ||
      !gradSubProg ||
      !displayProg
    ) {
      return;
    }

    // Fullscreen quad setup
    const quadVBO = gl.createBuffer();
    const quadIBO = gl.createBuffer();
    if (!quadVBO || !quadIBO) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, quadVBO);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
      gl.STATIC_DRAW
    );
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quadIBO);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array([0, 1, 2, 0, 2, 3]),
      gl.STATIC_DRAW
    );
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const blit = (target: FBO | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const createdTextures: WebGLTexture[] = [];
    const createdFBOs: WebGLFramebuffer[] = [];

    const createFBO = (
      w: number,
      h: number,
      spec: TextureFormatSpec
    ): FBO | null => {
      const texture = gl.createTexture();
      const fbo = gl.createFramebuffer();
      if (!texture || !fbo) return null;

      createdTextures.push(texture);
      createdFBOs.push(fbo);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, spec.filtering);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, spec.filtering);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        spec.internalFormat,
        w,
        h,
        0,
        spec.format,
        spec.type,
        null
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0
      );
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        attach: (unit: number) => {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return unit;
        },
      };
    };

    const createDoubleFBO = (
      w: number,
      h: number,
      spec: TextureFormatSpec
    ): DoubleFBO | null => {
      const fbo1 = createFBO(w, h, spec);
      const fbo2 = createFBO(w, h, spec);
      if (!fbo1 || !fbo2) return null;
      return {
        width: w,
        height: h,
        texelSizeX: fbo1.texelSizeX,
        texelSizeY: fbo1.texelSizeY,
        read: fbo1,
        write: fbo2,
        swap() {
          const temp = this.read;
          this.read = this.write;
          this.write = temp;
        },
      };
    };

    const getResolution = (baseRes: number) => {
      const w = Math.max(gl.drawingBufferWidth, 1);
      const h = Math.max(gl.drawingBufferHeight, 1);
      let aspect = w / h;
      if (aspect < 1) aspect = 1 / aspect;
      const min = Math.round(baseRes);
      const max = Math.round(baseRes * aspect);
      return w > h ? { width: max, height: min } : { width: min, height: max };
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.floor(window.innerWidth * dpr);
      const targetH = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
      }
    };

    resizeCanvas();

    const simSize = getResolution(SIM_RES);
    const dyeSize = getResolution(DYE_RES);

    const velocity = createDoubleFBO(simSize.width, simSize.height, rgFormat);
    const dye = createDoubleFBO(dyeSize.width, dyeSize.height, rgbaFormat);
    const divergence = createFBO(simSize.width, simSize.height, rFormat);
    const curl = createFBO(simSize.width, simSize.height, rFormat);
    const pressure = createDoubleFBO(simSize.width, simSize.height, rFormat);

    if (!velocity || !dye || !divergence || !curl || !pressure) {
      return;
    }

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: [number, number, number],
      radius: number,
      isRing = false
    ) => {
      const aspect = canvas.width / Math.max(canvas.height, 1);

      splatProg.bind();
      gl.uniform1i(splatProg.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatProg.uniforms.aspectRatio, aspect);
      gl.uniform2f(splatProg.uniforms.point, x, y);
      gl.uniform3f(splatProg.uniforms.color, dx, dy, 0.0);
      gl.uniform1f(splatProg.uniforms.radius, radius);
      gl.uniform1f(splatProg.uniforms.isRing, isRing ? 1.0 : 0.0);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(splatProg.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(splatProg.uniforms.color, color[0], color[1], color[2]);
      gl.uniform1f(splatProg.uniforms.isRing, isRing ? 1.0 : 0.0);
      blit(dye.write);
      dye.swap();
    };

    interface PointerQueueItem {
      x: number;
      y: number;
      dx: number;
      dy: number;
      isRing: boolean;
    }

    const splatQueue: PointerQueueItem[] = [];
    let lastX: number | null = null;
    let lastY: number | null = null;
    let lastInteractionAt = 0;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const wakeLoop = () => {
      lastInteractionAt = performance.now();
      if (rafId === null && !document.hidden && !reducedMotionQuery?.matches) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(step);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const x = e.clientX / Math.max(window.innerWidth, 1);
      const y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);

      if (lastX !== null && lastY !== null) {
        const dx = (x - lastX) * 6.5;
        const dy = (y - lastY) * 6.5;
        if (Math.abs(dx) > 0.0002 || Math.abs(dy) > 0.0002) {
          splatQueue.push({
            x,
            y,
            dx: Math.max(-0.45, Math.min(0.45, dx)),
            dy: Math.max(-0.45, Math.min(0.45, dy)),
            isRing: false,
          });
          wakeLoop();
        }
      }
      lastX = x;
      lastY = y;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const x = e.clientX / Math.max(window.innerWidth, 1);
      const y = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
      lastX = x;
      lastY = y;
      splatQueue.push({
        x,
        y,
        dx: 0,
        dy: 0,
        isRing: true,
      });
      wakeLoop();
    };

    const step = (now: number) => {
      if (document.hidden || reducedMotionQuery?.matches) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.0167);
      lastTime = now;

      resizeCanvas();

      // Drain queued pointer splats (capped to keep frame budget tight)
      const count = Math.min(splatQueue.length, 4);
      for (let i = 0; i < count; i++) {
        const item = splatQueue.shift();
        if (!item) break;
        if (item.isRing) {
          // Soft dark concentric ripple wave on click
          const dirs = 8;
          for (let k = 0; k < dirs; k++) {
            const ang = (k / dirs) * Math.PI * 2;
            splat(
              item.x + Math.cos(ang) * 0.004,
              item.y + Math.sin(ang) * 0.004,
              Math.cos(ang) * 0.14,
              Math.sin(ang) * 0.14,
              [0.32, 0.28, 0.36],
              0.0018,
              true
            );
          }
        } else {
          const speed = Math.hypot(item.dx, item.dy);
          const intensity = Math.min(0.42, 0.14 + speed * 1.1);
          splat(
            item.x,
            item.y,
            item.dx * 1.35,
            item.dy * 1.35,
            [intensity, intensity * 0.9, intensity * 1.05],
            0.0014,
            false
          );
        }
      }

      gl.disable(gl.BLEND);

      // 1. Curl
      curlProg.bind();
      gl.uniform2f(curlProg.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl);

      // 2. Vorticity confinement
      vorticityProg.bind();
      gl.uniform2f(
        vorticityProg.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY
      );
      gl.uniform1i(vorticityProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vorticityProg.uniforms.uCurl, curl.attach(1));
      gl.uniform1f(vorticityProg.uniforms.curl, CURL_STRENGTH);
      gl.uniform1f(vorticityProg.uniforms.dt, dt);
      blit(velocity.write);
      velocity.swap();

      // 3. Divergence
      divergenceProg.bind();
      gl.uniform2f(
        divergenceProg.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY
      );
      gl.uniform1i(divergenceProg.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence);

      // 4. Clear pressure
      clearProg.bind();
      gl.uniform1i(clearProg.uniforms.uTexture, pressure.read.attach(0));
      gl.uniform1f(clearProg.uniforms.value, 0.8);
      blit(pressure.write);
      pressure.swap();

      // 5. Jacobi pressure solver (18 iterations)
      pressureProg.bind();
      gl.uniform2f(
        pressureProg.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY
      );
      gl.uniform1i(pressureProg.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(pressureProg.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      // 6. Gradient subtraction
      gradSubProg.bind();
      gl.uniform2f(
        gradSubProg.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY
      );
      gl.uniform1i(gradSubProg.uniforms.uPressure, pressure.read.attach(0));
      gl.uniform1i(gradSubProg.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      // 7. Advect velocity
      advectionProg.bind();
      gl.uniform2f(
        advectionProg.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY
      );
      const velUnit = velocity.read.attach(0);
      gl.uniform1i(advectionProg.uniforms.uVelocity, velUnit);
      gl.uniform1i(advectionProg.uniforms.uSource, velUnit);
      gl.uniform1f(advectionProg.uniforms.dt, dt);
      gl.uniform1f(advectionProg.uniforms.dissipation, VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      // 8. Advect obsidian height/dye field
      gl.uniform2f(
        advectionProg.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY
      );
      gl.uniform1i(advectionProg.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectionProg.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectionProg.uniforms.dissipation, DYE_DISSIPATION);
      blit(dye.write);
      dye.swap();

      // 9. Render dark obsidian silk normals + Fresnel rim highlights
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      displayProg.bind();
      gl.uniform2f(
        displayProg.uniforms.texelSize,
        dye.texelSizeX,
        dye.texelSizeY
      );
      gl.uniform1i(displayProg.uniforms.uTexture, dye.read.attach(0));
      blit(null);

      // Sleep cleanly after dissipation completes to keep idle GPU usage at 0%
      if (now - lastInteractionAt > IDLE_SLEEP_MS && splatQueue.length === 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        rafId = null;
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (performance.now() - lastInteractionAt < IDLE_SLEEP_MS) {
        wakeLoop();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery?.addEventListener("change", handleReducedMotionChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery?.removeEventListener(
        "change",
        handleReducedMotionChange
      );

      createdFBOs.forEach((fbo) => gl.deleteFramebuffer(fbo));
      createdTextures.forEach((tex) => gl.deleteTexture(tex));
      gl.deleteBuffer(quadVBO);
      gl.deleteBuffer(quadIBO);
      gl.deleteShader(baseVert);
      [
        clearProg,
        splatProg,
        advectionProg,
        divergenceProg,
        curlProg,
        vorticityProg,
        pressureProg,
        gradSubProg,
        displayProg,
      ].forEach((p) => gl.deleteProgram(p.program));
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] w-full h-full pointer-events-none"
    />
  );
}
