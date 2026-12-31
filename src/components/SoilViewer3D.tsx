import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { DiagramData } from '../types/soil';
import { buildSceneForDiagram, type SceneHandle } from '../three/sceneBuilders';

interface LegendItem {
  label: string;
  swatchClass: string;
}

function getSceneMeta(diagram: DiagramData): { title: string; subtitle: string; legend: LegendItem[] } {
  switch (diagram.kind) {
    case 'phase':
      return {
        title: '3D Three-Phase Soil Prism',
        subtitle: `Vs : Vw : Va = ${diagram.vs.toFixed(2)} : ${diagram.vw.toFixed(2)} : ${diagram.va.toFixed(2)} ${diagram.volumeUnit}`,
        legend: [
          { label: 'Solids', swatchClass: 'bg-amber-800' },
          { label: 'Water', swatchClass: 'bg-sky-500' },
          { label: 'Air', swatchClass: 'bg-amber-100 border border-amber-600' },
        ],
      };
    case 'cylinder':
      return {
        title: '3D Compacted Cylinder Specimen',
        subtitle: `∅${diagram.diameterMm} mm × ${diagram.heightMm} mm · V = ${diagram.volumeCc.toFixed(1)} cc`,
        legend: [
          { label: 'Solids', swatchClass: 'bg-amber-800' },
          { label: 'Water', swatchClass: 'bg-sky-500' },
          { label: 'Air', swatchClass: 'bg-amber-100 border border-amber-600' },
        ],
      };
    case 'borrow':
      return {
        title: '3D Borrow-Pit to Embankment Model',
        subtitle: `Constant Vs = ${diagram.solidsV.toFixed(1)} m³`,
        legend: [
          { label: 'Borrow Soil', swatchClass: 'bg-amber-700' },
          { label: 'Compacted Fill', swatchClass: 'bg-amber-950' },
          { label: 'Transfer (Vs)', swatchClass: 'bg-sky-600' },
        ],
      };
    case 'wax':
      return {
        title: '3D Paraffin Wax Immersion Beaker',
        subtitle: `ΔV = ${diagram.displacedMl.toFixed(1)} ml · Vwax = ${diagram.waxVolCc.toFixed(2)} cc`,
        legend: [
          { label: 'Clay', swatchClass: 'bg-amber-800' },
          { label: 'Wax Coat', swatchClass: 'bg-amber-400' },
          { label: 'Water', swatchClass: 'bg-sky-400' },
        ],
      };
    case 'proctor':
      return {
        title: '3D Proctor & Zero Air Voids Surface',
        subtitle: `MDD = ${diagram.mdd.toFixed(1)} kN/m³ · ZAV = ${diagram.zavAtOmc.toFixed(2)} kN/m³`,
        legend: [
          { label: 'Proctor Curve', swatchClass: 'bg-blue-700' },
          { label: 'ZAV (Sr=100%)', swatchClass: 'bg-red-600' },
          { label: 'Air Void Gap', swatchClass: 'bg-amber-500' },
        ],
      };
    case 'grain-size':
      return {
        title: '3D IS Brass Sieve Stack',
        subtitle: `${diagram.rows.length} sieves · ${diagram.totalMassG.toFixed(0)} g sample`,
        legend: [
          { label: 'Brass Sieve', swatchClass: 'bg-yellow-600' },
          { label: 'Retained Soil', swatchClass: 'bg-amber-800' },
          { label: 'Wire Mesh', swatchClass: 'bg-stone-500' },
        ],
      };
    case 'plasticity':
      return {
        title: diagram.consistencyBar ? '3D IS 1498 Chart & Atterberg Bar' : '3D IS 1498 Plasticity Chart',
        subtitle: diagram.points.map((p) => `${p.label}: ${p.symbol}`).join(' · '),
        legend: [
          { label: 'A-Line', swatchClass: 'bg-red-600' },
          { label: 'Soil Point', swatchClass: 'bg-violet-600' },
          ...(diagram.consistencyBar ? [{ label: 'Plastic Range', swatchClass: 'bg-violet-300' }] : []),
        ],
      };
    case 'coarse-class':
      return {
        title: '3D Particle Fractions & Checks',
        subtitle: `${diagram.classification} · Cu = ${diagram.cu} · Cc = ${diagram.cc}`,
        legend: [
          { label: 'Gravel', swatchClass: 'bg-amber-800' },
          { label: 'Sand', swatchClass: 'bg-sky-600' },
          { label: 'Fines', swatchClass: 'bg-orange-500' },
        ],
      };
  }
}

function detectSoftwareWebGL(): { supported: boolean; isSoftware: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return { supported: false, isSoftware: false };
    let isSoftware = false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    }
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();
    return { supported: true, isSoftware };
  } catch {
    return { supported: false, isSoftware: false };
  }
}

type CamPreset = 'iso' | 'front' | 'top';

interface SoilViewer3DProps {
  diagram: DiagramData;
  onWebGLUnavailable?: () => void;
}

export function SoilViewer3D({ diagram, onWebGLUnavailable }: SoilViewer3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodePct, setExplodePct] = useState(0);
  const [useCompareB, setUseCompareB] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [activePreset, setActivePreset] = useState<CamPreset>('iso');
  const [contextLost, setContextLost] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const explodeRef = useRef(0);
  const compareBRef = useRef(false);
  const lastKindRef = useRef<DiagramData['kind'] | null>(null);
  const camGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  const handleRef = useRef<SceneHandle | null>(null);
  const engineRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    maxAnisotropy: number;
    isSoftwareGl: boolean;
    requestRender: () => void;
  } | null>(null);

  const meta = useMemo(() => getSceneMeta(diagram), [diagram]);
  const compareState = diagram.kind === 'phase' ? diagram.compareState : undefined;

  useEffect(() => {
    if (!compareState) {
      setUseCompareB(false);
      compareBRef.current = false;
    }
  }, [compareState]);

  useEffect(() => {
    explodeRef.current = explodePct / 100;
    engineRef.current?.requestRender();
  }, [explodePct]);

  useEffect(() => {
    compareBRef.current = useCompareB;
    engineRef.current?.requestRender();
  }, [useCompareB]);

  // Initialize Three.js renderer once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const probe = detectSoftwareWebGL();
    if (!probe.supported) {
      setWebglError('WebGL is unavailable in this browser.');
      onWebGLUnavailable?.();
      return;
    }

    const isSoftwareGl = probe.isSoftware;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      setWebglError('Could not initialize the 3D WebGL viewport.');
      onWebGLUnavailable?.();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const maxAnisotropy = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f1f5f9');
    scene.fog = new THREE.Fog('#f1f5f9', 16, 40);

    // Zero-dependency studio environment reflections on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-point warm/cool laboratory lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.92);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff7ed, 2.05);
    key.position.set(6, 9, 7);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 28;
      key.shadow.camera.left = -7;
      key.shadow.camera.right = 7;
      key.shadow.camera.top = 7;
      key.shadow.camera.bottom = -7;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe0f2fe, 0.85);
    rim.position.set(-6, 4.5, -5);
    scene.add(rim);

    const getSize = () => ({
      w: Math.max(container.clientWidth, 240),
      h: Math.max(container.clientHeight, 240),
    });

    const { w: initW, h: initH } = getSize();
    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 70);
    camera.position.set(4.3, 2.85, 5.2);
    renderer.setSize(initW, initH, false);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.minDistance = 2.0;
    controls.maxDistance = 16.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    let frameId: number | null = null;
    let pollTimerId: number | null = null;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let isContextLost = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext();
      if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext && gl.fenceSync) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed || isContextLost) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            pollTimerId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            pollTimerId = window.setTimeout(cb, 40);
          }
        };
        pollTimerId = window.setTimeout(poll, 8);
      } else {
        pollTimerId = window.setTimeout(cb, 40);
      }
    };

    const requestRender = () => {
      if (disposed || isContextLost) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        frameId = null;
        if (disposed || isContextLost) {
          renderBusy = false;
          return;
        }
        renderDirty = false;

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let moving = false;
        try {
          if (handleRef.current) {
            moving = handleRef.current.applyState(explodeRef.current, compareBRef.current, dt);
          }
          if (camGoalRef.current) {
            const goal = camGoalRef.current;
            if (isSoftwareGl) {
              camera.position.copy(goal.pos);
              controls.target.copy(goal.target);
              camGoalRef.current = null;
            } else {
              camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.pos.x, 9, dt);
              camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.pos.y, 9, dt);
              camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.pos.z, 9, dt);
              controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target.x, 9, dt);
              controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target.y, 9, dt);
              controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target.z, 9, dt);
              if (
                camera.position.distanceTo(goal.pos) < 0.02 &&
                controls.target.distanceTo(goal.target) < 0.02
              ) {
                camera.position.copy(goal.pos);
                controls.target.copy(goal.target);
                camGoalRef.current = null;
              } else {
                moving = true;
              }
            }
          }
          const controlsMoved = controls.update();
          if (controlsMoved) moving = true;
          renderer.render(scene, camera);
        } catch (err) {
          console.error('3D render error:', err);
          setWebglError('3D scene encountered a rendering error.');
          renderBusy = false;
          return;
        }

        const done = () => {
          renderBusy = false;
          if (renderDirty || moving) {
            requestRender();
          }
        };

        if (isSoftwareGl && (renderDirty || moving)) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    // Cancel camera preset animations immediately when user manually drags/zooms
    const handleControlStart = () => {
      camGoalRef.current = null;
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', requestRender);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
      setContextLost(true);
    };
    const handleContextRestored = () => {
      isContextLost = false;
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const syncSize = () => {
      if (disposed) return;
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    engineRef.current = {
      scene,
      camera,
      controls,
      renderer,
      maxAnisotropy,
      isSoftwareGl,
      requestRender,
    };

    // Build initial scene
    try {
      const initial = buildSceneForDiagram(diagram, maxAnisotropy, isSoftwareGl);
      if (initial) {
        handleRef.current = initial;
        lastKindRef.current = diagram.kind;
        scene.add(initial.group);
        camera.position.copy(initial.cameraPos);
        controls.target.copy(initial.target);
        controls.update();
        initial.applyState(explodeRef.current, compareBRef.current, 10);
      }
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    } catch (err) {
      console.error('3D scene build error:', err);
      setWebglError('Could not build 3D model for these inputs.');
    }

    // Double-check layout size after first frame paint
    window.requestAnimationFrame(syncSize);

    return () => {
      disposed = true;
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      if (pollTimerId !== null) window.clearTimeout(pollTimerId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', requestRender);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      if (handleRef.current) {
        scene.remove(handleRef.current.group);
        handleRef.current.dispose();
        handleRef.current = null;
      }
      controls.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
    // Initialize renderer once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rebuild only the scene group when diagram data changes (keep renderer + IBL intact)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const { scene, camera, controls, maxAnisotropy, isSoftwareGl, requestRender } = engine;
    if (handleRef.current) {
      scene.remove(handleRef.current.group);
      handleRef.current.dispose();
      handleRef.current = null;
    }

    try {
      const next = buildSceneForDiagram(diagram, maxAnisotropy, isSoftwareGl);
      if (!next) return;

      handleRef.current = next;
      scene.add(next.group);
      setWebglError(null);

      if (lastKindRef.current !== diagram.kind) {
        camGoalRef.current = null;
        camera.position.copy(next.cameraPos);
        controls.target.copy(next.target);
        controls.update();
        lastKindRef.current = diagram.kind;
        setActivePreset('iso');
        setExplodePct(0);
        explodeRef.current = 0;
        next.applyState(0, compareBRef.current, 10);
      } else {
        // Live parameter edit on same problem: snap cleanly when software GL or update smoothly
        next.applyState(explodeRef.current, compareBRef.current, 10);
      }

      requestRender();
    } catch (err) {
      console.error('3D scene rebuild error:', err);
      setWebglError('Could not update 3D model for these parameter values.');
    }
  }, [diagram]);

  const applyCameraPreset = (preset: CamPreset) => {
    const engine = engineRef.current;
    const handle = handleRef.current;
    if (!engine || !handle) return;
    setActivePreset(preset);

    const tgt = handle.target.clone();
    const dist = handle.cameraPos.distanceTo(handle.target);
    let pos: THREE.Vector3;

    if (preset === 'iso') {
      pos = handle.cameraPos.clone();
    } else if (preset === 'front') {
      pos = new THREE.Vector3(tgt.x, tgt.y + 0.15, tgt.z + dist * 1.02);
    } else {
      pos = new THREE.Vector3(tgt.x, tgt.y + dist * 1.05, tgt.z + 0.45);
    }

    camGoalRef.current = { pos, target: tgt };
    engine.requestRender();
  };

  if (webglError) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm text-amber-900">
        <p className="font-semibold">{webglError}</p>
        <p className="text-xs text-amber-800 mt-1">Switch to the 2D Diagram tab to inspect the schematic.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white flex flex-col">
      {/* Unobstructed Header Strip OUTSIDE the WebGL canvas */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-semibold text-slate-900 font-display leading-tight">
            {meta.title}
          </div>
          <div className="text-[11px] font-mono text-slate-600 leading-tight mt-0.5 truncate">
            {meta.subtitle}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {meta.legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700">
              <span className={`inline-block w-2.5 h-2.5 rounded-xs ${item.swatchClass}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      {/* Dedicated Unobstructed 3D Viewport */}
      <div className="relative w-full h-[360px] sm:h-[400px] bg-slate-100 select-none">
        {/* Empty WebGL mount container */}
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Context Lost Overlay */}
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-100/95 text-center p-4">
            <div className="rounded-lg border border-amber-300 bg-white px-4 py-3 text-xs text-slate-800 shadow-sm">
              WebGL rendering context paused. Restoring view…
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control Dock (solid bg-white/95 — zero backdrop-blur) */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex justify-center pointer-events-none">
          <div className="pointer-events-auto w-full max-w-[600px] rounded-lg border border-slate-200 bg-white/95 shadow-sm overflow-hidden">
            {controlsOpen ? (
              <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                {/* Explode Slider */}
                <label className="flex items-center gap-2 text-[11px] font-semibold text-slate-700 min-w-[140px] flex-1">
                  <span className="whitespace-nowrap shrink-0">Explode</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodePct}
                    onChange={(e) => setExplodePct(Number(e.target.value))}
                    aria-label="Exploded view separation"
                    className="w-full h-1.5 accent-blue-700 cursor-pointer"
                  />
                  <span className="font-mono tabular-nums text-[10.5px] text-slate-600 w-8 text-right shrink-0">
                    {explodePct}%
                  </span>
                </label>

                {/* Before / After State Toggle */}
                {compareState && (
                  <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setUseCompareB(false)}
                      className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        !useCompareB ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {compareState.labelA}
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseCompareB(true)}
                      className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        useCompareB ? 'bg-sky-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {compareState.labelB}
                    </button>
                  </div>
                )}

                {/* Camera Presets */}
                <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 shrink-0">
                  {(['iso', 'front', 'top'] as CamPreset[]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => applyCameraPreset(preset)}
                      className={`px-2 py-0.5 text-[10.5px] font-semibold rounded-sm capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                        activePreset === preset
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => applyCameraPreset('iso')}
                    title="Reset Camera"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[10.5px] font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setControlsOpen(false)}
                    title="Hide Controls"
                    className="inline-flex items-center justify-center p-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-2.5 py-1.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  3D Controls · Drag to orbit, scroll to zoom
                </span>
                <button
                  type="button"
                  onClick={() => setControlsOpen(true)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-blue-700 hover:text-blue-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Show
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
