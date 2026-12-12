import * as THREE from "/static/vendor/three.module.min.js";

const WORLD_X_MIN = -0.55;
const WORLD_X_MAX = 6.35;
const WORLD_WIDTH = WORLD_X_MAX - WORLD_X_MIN;

const PLANET_ANGLES = {
  mercury: 0.46,
  venus: -0.38,
  earth: 0.34,
  mars: 0.27,
  jupiter: 0.08,
};

function createPlanetTexture(hexColor, isJupiter = false) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.48;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const grad = ctx.createRadialGradient(
    cx - radius * 0.32,
    cy - radius * 0.15,
    radius * 0.08,
    cx,
    cy,
    radius
  );
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.28, hexColor);
  grad.addColorStop(1, "#0f172a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  if (isJupiter) {
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#9a5b32";
    ctx.fillRect(0, size * 0.32, size, size * 0.1);
    ctx.fillRect(0, size * 0.56, size, size * 0.12);
    ctx.fillStyle = "#f3e2c7";
    ctx.fillRect(0, size * 0.44, size, size * 0.07);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SolarStationSimulation {
  constructor(canvas, labelsContainer, options = {}) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.onChangeDistance = options.onChangeDistance || (() => {});
    this.planets = options.planets || [];

    this.paused = false;
    this.targetR = options.initialR ?? 1.52;
    this.currentR = this.targetR;
    this.currentS = options.initialS ?? 20;
    this.currentG = options.initialG ?? 589.08;
    this.currentP = options.initialP ?? 2591.93;
    this.absorptionFlash = 0;

    this.isDragging = false;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this._initRendererAndScene();
    this._buildBackground();
    this._buildLightFlux();
    this._buildDistanceAxis();
    this._buildOrbitsAndPlanets();
    this._buildSun();
    this._buildPhotons();
    this._buildStation();
    this._buildLabels();
    this._bindEvents();
    this._resize();

    this._rafId = requestAnimationFrame(() => this._animate());
  }

  _initRendererAndScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x040710, 1);

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(
      WORLD_X_MIN,
      WORLD_X_MAX,
      1.2,
      -1.2,
      0.1,
      20
    );
    this.camera.position.set(0, 0, 10);
    this.camera.lookAt(0, 0, 0);
  }

  _buildBackground() {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = WORLD_X_MIN + Math.random() * WORLD_WIDTH;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
      positions[i * 3 + 2] = -1.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 2.0,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.45,
    });
    this.scene.add(new THREE.Points(geo, mat));
  }

  _buildLightFlux() {
    const geo = new THREE.PlaneGeometry(WORLD_WIDTH, 4.5);
    this.fluxMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xy;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec2 vWorldPos;
        uniform float uTime;
        void main() {
          float dist = length(vWorldPos);
          float angle = atan(vWorldPos.y, vWorldPos.x);
          float cone = smoothstep(0.95, 0.15, abs(angle));
          float invSq = 0.085 / (dist * dist + 0.085);
          float wave = 0.94 + 0.06 * sin(dist * 7.0 - uTime * 2.4);
          float alpha = clamp(invSq * cone * wave * 0.52, 0.0, 0.48);
          vec3 col = mix(vec3(0.96, 0.62, 0.08), vec3(1.0, 0.88, 0.45), clamp(invSq * 1.4, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const mesh = new THREE.Mesh(geo, this.fluxMat);
    mesh.position.set((WORLD_X_MIN + WORLD_X_MAX) / 2, 0, -0.5);
    this.scene.add(mesh);
  }

  _buildDistanceAxis() {
    const axisY = -0.68;
    const pts = [new THREE.Vector3(0, axisY, -0.3), new THREE.Vector3(6.05, axisY, -0.3)];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.75,
    });
    this.scene.add(new THREE.Line(lineGeo, lineMat));

    this.axisTicks = [0.5, 1, 1.5, 2, 3, 4, 5, 6];
    this.axisY = axisY;
    const tickVerts = [];
    for (const r of this.axisTicks) {
      tickVerts.push(r, axisY - 0.04, -0.3, r, axisY + 0.04, -0.3);
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute("position", new THREE.Float32BufferAttribute(tickVerts, 3));
    const ticks = new THREE.LineSegments(tickGeo, lineMat);
    this.scene.add(ticks);
  }

  _buildOrbitsAndPlanets() {
    this.planetNodes = [];
    for (const planet of this.planets) {
      const segments = 96;
      const maxAngle = Math.min(0.88, Math.max(0.24, 1.15 / planet.r));
      const arcPts = [];
      for (let i = 0; i <= segments; i += 1) {
        const a = -maxAngle + (2 * maxAngle * i) / segments;
        arcPts.push(new THREE.Vector3(planet.r * Math.cos(a), planet.r * Math.sin(a), -0.2));
      }
      const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
      const arcMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(planet.color),
        transparent: true,
        opacity: 0.25,
      });
      const orbitLine = new THREE.Line(arcGeo, arcMat);
      this.scene.add(orbitLine);

      const angle = PLANET_ANGLES[planet.id] ?? 0.25;
      const px = planet.r * Math.cos(angle);
      const py = planet.r * Math.sin(angle);

      const pGeo = new THREE.CircleGeometry(planet.visual_radius, 40);
      const pTex = createPlanetTexture(planet.color, planet.id === "jupiter");
      const pMat = new THREE.MeshBasicMaterial({
        map: pTex,
        transparent: true,
      });
      const mesh = new THREE.Mesh(pGeo, pMat);
      mesh.position.set(px, py, 0.2);
      this.scene.add(mesh);

      const ringGeo = new THREE.RingGeometry(
        planet.visual_radius * 1.18,
        planet.visual_radius * 1.38,
        40
      );
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(planet.color),
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(px, py, 0.21);
      this.scene.add(ring);

      this.planetNodes.push({
        planet,
        mesh,
        ring,
        ringMat,
        orbitMat: arcMat,
        x: px,
        y: py,
      });
    }
  }

  _buildSun() {
    const coronaGeo = new THREE.CircleGeometry(0.36, 48);
    this.sunCoronaMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          float r = length(vUv);
          float pulse = 0.94 + 0.06 * sin(uTime * 3.0);
          float glow = smoothstep(1.0, 0.18, r / pulse);
          vec3 col = mix(vec3(0.96, 0.45, 0.05), vec3(1.0, 0.93, 0.55), glow);
          gl_FragColor = vec4(col, glow * 0.85);
        }
      `,
    });
    const corona = new THREE.Mesh(coronaGeo, this.sunCoronaMat);
    corona.position.set(0, 0, -0.02);
    this.scene.add(corona);

    const coreGeo = new THREE.CircleGeometry(0.17, 48);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const core = new THREE.Mesh(coreGeo, coreMat);
    core.position.set(0, 0, 0.0);
    this.scene.add(core);
  }

  _buildPhotons() {
    this.photonCount = 320;
    this.photonData = [];
    const positions = new Float32Array(this.photonCount * 3);
    const colors = new Float32Array(this.photonCount * 3);

    for (let i = 0; i < this.photonCount; i += 1) {
      const r = 0.2 + Math.random() * 6.0;
      const angle = (Math.random() - 0.5) * 0.9;
      const speed = 1.05 + Math.random() * 0.35;
      this.photonData.push({ r, angle, speed });
      positions[i * 3] = r * Math.cos(angle);
      positions[i * 3 + 1] = r * Math.sin(angle);
      positions[i * 3 + 2] = 0.1;
      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.85;
      colors[i * 3 + 2] = 0.35;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    this.photonGeo = geo;

    const mat = new THREE.PointsMaterial({
      size: 3.4,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.photons = new THREE.Points(geo, mat);
    this.scene.add(this.photons);
  }

  _buildStation() {
    this.stationGroup = new THREE.Group();
    this.stationGroup.position.set(this.currentR, 0, 0.35);

    const bodyGeo = new THREE.PlaneGeometry(0.085, 0.095);
    const bodyMat = new THREE.MeshBasicMaterial({ color: 0xcbd5e1 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    this.stationGroup.add(body);

    const moduleGeo = new THREE.PlaneGeometry(0.05, 0.05);
    const moduleMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const mod = new THREE.Mesh(moduleGeo, moduleMat);
    mod.position.set(0.02, 0, 0.01);
    this.stationGroup.add(mod);

    const dishGeo = new THREE.CircleGeometry(0.032, 16, Math.PI * 0.5, Math.PI);
    const dishMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.set(0.055, 0, 0.01);
    this.stationGroup.add(dish);

    this.panelGroup = new THREE.Group();
    const wingGeo = new THREE.PlaneGeometry(0.065, 0.16);
    this.panelBaseMat = new THREE.MeshBasicMaterial({ color: 0x1d4ed8 });
    this.panelGlowMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    });

    const topWing = new THREE.Mesh(wingGeo, this.panelBaseMat);
    topWing.position.set(-0.01, 0.14, 0);
    const topGlow = new THREE.Mesh(wingGeo, this.panelGlowMat);
    topGlow.position.set(-0.01, 0.14, 0.01);

    const botWing = new THREE.Mesh(wingGeo, this.panelBaseMat);
    botWing.position.set(-0.01, -0.14, 0);
    const botGlow = new THREE.Mesh(wingGeo, this.panelGlowMat);
    botGlow.position.set(-0.01, -0.14, 0.01);

    this.panelGroup.add(topWing, topGlow, botWing, botGlow);
    this.stationGroup.add(this.panelGroup);

    const frameMat = new THREE.LineBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.75 });
    const gridVerts = [
      -0.042, 0.06, 0.02, 0.022, 0.06, 0.02,
      -0.042, 0.14, 0.02, 0.022, 0.14, 0.02,
      -0.042, 0.22, 0.02, 0.022, 0.22, 0.02,
      -0.042, -0.06, 0.02, 0.022, -0.06, 0.02,
      -0.042, -0.14, 0.02, 0.022, -0.14, 0.02,
      -0.042, -0.22, 0.02, 0.022, -0.22, 0.02,
    ];
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridVerts, 3));
    this.panelGroup.add(new THREE.LineSegments(gridGeo, frameMat));

    this.scene.add(this.stationGroup);

    const spanPts = [new THREE.Vector3(0.2, 0, 0.05), new THREE.Vector3(this.currentR, 0, 0.05)];
    this.spanGeo = new THREE.BufferGeometry().setFromPoints(spanPts);
    const spanMat = new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: 0.08,
      gapSize: 0.05,
      transparent: true,
      opacity: 0.55,
    });
    this.spanLine = new THREE.Line(this.spanGeo, spanMat);
    this.spanLine.computeLineDistances();
    this.scene.add(this.spanLine);
  }

  _buildLabels() {
    this.labelsContainer.innerHTML = "";
    this.labelElements = {};

    const createLabel = (id, html, extraClass = "") => {
      const el = document.createElement("div");
      el.className = `sim-label ${extraClass}`.trim();
      el.innerHTML = html;
      this.labelsContainer.appendChild(el);
      this.labelElements[id] = el;
    };

    createLabel("sun", "Сонце");

    for (const node of this.planetNodes) {
      createLabel(
        node.planet.id,
        `${node.planet.name}<span class="sim-label-sub">${node.planet.r.toFixed(2).replace(".", ",")} а. о.</span>`
      );
    }

    for (const tick of this.axisTicks) {
      createLabel(`tick-${tick}`, `${String(tick).replace(".", ",")} а. о.`, "sim-label-sub");
    }

    createLabel("station", "Станція", "sim-label-station");
  }

  _worldToScreen(wx, wy) {
    const vec = new THREE.Vector3(wx, wy, 0);
    vec.project(this.camera);
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (vec.x * 0.5 + 0.5) * rect.width,
      y: (-vec.y * 0.5 + 0.5) * rect.height,
    };
  }

  _screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    return {
      x: THREE.MathUtils.lerp(this.camera.left, this.camera.right, (nx + 1) * 0.5),
      y: THREE.MathUtils.lerp(this.camera.bottom, this.camera.top, (ny + 1) * 0.5),
    };
  }

  _bindEvents() {
    this._resizeObserver = new ResizeObserver(() => this._resize());
    this._resizeObserver.observe(this.canvas.parentElement);

    const onPointerDown = (ev) => {
      const world = this._screenToWorld(ev.clientX, ev.clientY);
      for (const node of this.planetNodes) {
        const dx = world.x - node.x;
        const dy = world.y - node.y;
        const hitRadius = Math.max(node.planet.visual_radius * 1.8, 0.14);
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          this.onChangeDistance(node.planet.r);
          return;
        }
      }

      this.isDragging = true;
      this.canvas.classList.add("is-dragging");
      this.canvas.setPointerCapture(ev.pointerId);
      const clampedR = THREE.MathUtils.clamp(world.x, 0.4, 6.0);
      this.onChangeDistance(Number(clampedR.toFixed(2)));
    };

    const onPointerMove = (ev) => {
      if (!this.isDragging) return;
      const world = this._screenToWorld(ev.clientX, ev.clientY);
      const clampedR = THREE.MathUtils.clamp(world.x, 0.4, 6.0);
      this.onChangeDistance(Number(clampedR.toFixed(2)));
    };

    const onPointerUp = (ev) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.canvas.classList.remove("is-dragging");
      if (this.canvas.hasPointerCapture(ev.pointerId)) {
        this.canvas.releasePointerCapture(ev.pointerId);
      }
    };

    this.canvas.addEventListener("pointerdown", onPointerDown);
    this.canvas.addEventListener("pointermove", onPointerMove);
    this.canvas.addEventListener("pointerup", onPointerUp);
    this.canvas.addEventListener("pointercancel", onPointerUp);

    this._cleanupEvents = () => {
      this._resizeObserver.disconnect();
      this.canvas.removeEventListener("pointerdown", onPointerDown);
      this.canvas.removeEventListener("pointermove", onPointerMove);
      this.canvas.removeEventListener("pointerup", onPointerUp);
      this.canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }

  _resize() {
    const parent = this.canvas.parentElement;
    const width = Math.max(parent.clientWidth, 1);
    const height = Math.max(parent.clientHeight, 1);
    this.renderer.setSize(width, height, false);

    const aspect = width / height;
    const halfH = (WORLD_WIDTH / aspect) * 0.5;
    this.camera.left = WORLD_X_MIN;
    this.camera.right = WORLD_X_MAX;
    this.camera.top = halfH;
    this.camera.bottom = -halfH;
    this.camera.updateProjectionMatrix();
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
  }

  updateState(state) {
    if (!state || !state.inputs) return;
    this.targetR = state.inputs.r;
    this.currentS = state.inputs.s;
    this.currentG = state.irradiance_g;
    this.currentP = state.power_p;

    const matchedId = state.matched_planet ? state.matched_planet.id : null;
    for (const node of this.planetNodes) {
      const isActive = node.planet.id === matchedId;
      node.orbitMat.opacity = isActive ? 0.78 : 0.22;
      node.ringMat.opacity = isActive ? 0.9 : 0.0;
    }

    const panelScale = Math.sqrt(this.currentS / 20.0);
    this.panelGroup.scale.set(1, THREE.MathUtils.clamp(panelScale, 0.45, 2.0), 1);

    const stLabel = this.labelElements.station;
    if (stLabel) {
      const pStr = this.currentP.toFixed(1).replace(".", ",");
      stLabel.innerHTML = `Станція<span class="sim-label-sub">${pStr} Вт</span>`;
    }
  }

  _updateLabels() {
    const sunPos = this._worldToScreen(0, 0.22);
    if (this.labelElements.sun) {
      this.labelElements.sun.style.left = `${sunPos.x}px`;
      this.labelElements.sun.style.top = `${sunPos.y}px`;
    }

    for (const node of this.planetNodes) {
      const pos = this._worldToScreen(node.x, node.y + node.planet.visual_radius + 0.03);
      const el = this.labelElements[node.planet.id];
      if (el) {
        el.style.left = `${pos.x}px`;
        el.style.top = `${pos.y}px`;
      }
    }

    for (const tick of this.axisTicks) {
      const pos = this._worldToScreen(tick, this.axisY - 0.06);
      const el = this.labelElements[`tick-${tick}`];
      if (el) {
        el.style.left = `${pos.x}px`;
        el.style.top = `${pos.y}px`;
      }
    }

    const stPos = this._worldToScreen(this.currentR, -0.22);
    if (this.labelElements.station) {
      this.labelElements.station.style.left = `${stPos.x}px`;
      this.labelElements.station.style.top = `${stPos.y}px`;
    }
  }

  _animate() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    if (!this.paused) {
      this.elapsed += dt;
      this.fluxMat.uniforms.uTime.value = this.elapsed;
      this.sunCoronaMat.uniforms.uTime.value = this.elapsed;
    }

    this.currentR += (this.targetR - this.currentR) * Math.min(1, dt * 12);
    this.stationGroup.position.x = this.currentR;

    const spanPositions = this.spanGeo.attributes.position.array;
    spanPositions[3] = this.currentR;
    this.spanGeo.attributes.position.needsUpdate = true;
    this.spanLine.computeLineDistances();

    const panelHalfSpan = 0.22 * this.panelGroup.scale.y;
    const posArr = this.photonGeo.attributes.position.array;
    const colArr = this.photonGeo.attributes.color.array;

    for (let i = 0; i < this.photonCount; i += 1) {
      const p = this.photonData[i];
      if (!this.paused) {
        const prevX = p.r * Math.cos(p.angle);
        p.r += p.speed * dt;
        const nextX = p.r * Math.cos(p.angle);
        const nextY = p.r * Math.sin(p.angle);

        if (prevX < this.currentR && nextX >= this.currentR && Math.abs(nextY) <= panelHalfSpan) {
          this.absorptionFlash = Math.min(1.0, this.absorptionFlash + 0.16);
        }

        if (p.r > 6.3) {
          p.r = 0.2;
          p.angle = (Math.random() - 0.5) * 0.9;
        }
      }

      posArr[i * 3] = p.r * Math.cos(p.angle);
      posArr[i * 3 + 1] = p.r * Math.sin(p.angle);

      const brightness = Math.min(1.0, 0.42 / (p.r * p.r + 0.22));
      colArr[i * 3] = brightness;
      colArr[i * 3 + 1] = brightness * 0.85;
      colArr[i * 3 + 2] = brightness * 0.35;
    }

    this.photonGeo.attributes.position.needsUpdate = true;
    this.photonGeo.attributes.color.needsUpdate = true;

    this.absorptionFlash = Math.max(0, this.absorptionFlash - dt * 2.2);
    const normIrr = Math.min(1.0, Math.pow(this.currentG / 1361.0, 0.5));
    this.panelGlowMat.opacity = 0.12 + normIrr * 0.52 + this.absorptionFlash * 0.25;

    this._updateLabels();
    this.renderer.render(this.scene, this.camera);
    this._rafId = requestAnimationFrame(() => this._animate());
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    if (this._cleanupEvents) this._cleanupEvents();
    this.renderer.dispose();
  }
}
