import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import * as THREE from 'three';
import { Canvas, extend, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox, useGLTF } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from '@react-three/rapier';
import { MeshLineGeometry, MeshLineMaterial } from 'meshline';
import { profile } from '@/data/profile';

extend({ MeshLineGeometry, MeshLineMaterial });

const CARD_GLB_URL = '/assets/card.glb';
const LANYARD_TEX_URL = '/assets/lanyard.png';

type LerpedRigidBody = RapierRigidBody & { lerped?: THREE.Vector3 };

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class LanyardErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('[Lanyard] Fallback engaged:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Generates a vibrant woven orange lanyard strap texture matching the reference
 * aesthetic when public/assets/lanyard.png is not yet provided.
 */
function createProceduralStrapTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich vibrant orange nylon base
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#ea580c');
    grad.addColorStop(0.14, '#f97316');
    grad.addColorStop(0.5, '#fb7a1e');
    grad.addColorStop(0.86, '#f97316');
    grad.addColorStop(1, '#ea580c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle fine woven nylon texture
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1.5;
    for (let x = -128; x < canvas.width + 128; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 48, canvas.height);
      ctx.stroke();
    }

    // Subtle edge stitching lines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.fillRect(0, 6, canvas.width, 2);
    ctx.fillRect(0, canvas.height - 8, canvas.width, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a real extruded rounded-rectangle badge geometry with a punched pill
 * cutout near the top for the metallic lanyard key-ring.
 */
function createExtrudedBadgeGeometry(): THREE.ExtrudeGeometry {
  const w = 1.82;
  const h = 2.52;
  const r = 0.14;
  const hw = w / 2;
  const hh = h / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  // Punched pill-shaped lanyard cutout near the top edge
  const slotW = 0.42;
  const slotH = 0.095;
  const slotR = slotH / 2;
  const slotY = hh - 0.19;
  const shw = slotW / 2;

  const hole = new THREE.Path();
  hole.moveTo(-shw + slotR, slotY - slotR);
  hole.lineTo(shw - slotR, slotY - slotR);
  hole.absarc(shw - slotR, slotY, slotR, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-shw + slotR, slotY + slotR);
  hole.absarc(-shw + slotR, slotY, slotR, Math.PI / 2, (3 * Math.PI) / 2, false);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
  });
  geo.center();
  return geo;
}

/**
 * High-DPI front & back artwork textures mapped below the punched cutout slot
 * on the crisp matte-white badge.
 */
function createBadgeArtworkTextures() {
  const createFront = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 880;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Bold geometric stylized "M" monogram with diagonal slice cuts & soft drop shadow
      const drawMonogram = (offsetX: number, offsetY: number, fill: string | CanvasGradient) => {
        ctx.save();
        ctx.translate(offsetX, offsetY);
        ctx.fillStyle = fill;

        // Left vertical pillar
        ctx.beginPath();
        ctx.roundRect(142, 118, 92, 470, 14);
        ctx.fill();

        // Right vertical pillar
        ctx.beginPath();
        ctx.roundRect(534, 118, 92, 470, 14);
        ctx.fill();

        // Center V strokes forming bold modern M
        ctx.beginPath();
        ctx.moveTo(156, 118);
        ctx.lineTo(246, 118);
        ctx.lineTo(398, 355);
        ctx.lineTo(384, 468);
        ctx.lineTo(156, 206);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(612, 118);
        ctx.lineTo(522, 118);
        ctx.lineTo(370, 355);
        ctx.lineTo(384, 468);
        ctx.lineTo(612, 206);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      };

      // Subtle architectural drop shadow behind monogram
      drawMonogram(14, 14, 'rgba(15, 23, 42, 0.14)');

      // Main vibrant orange-to-deep-coral gradient M
      const grad = ctx.createLinearGradient(140, 110, 630, 600);
      grad.addColorStop(0, '#f97316');
      grad.addColorStop(0.55, '#ea580c');
      grad.addColorStop(1, '#c2410c');
      drawMonogram(0, 0, grad);

      // Clean diagonal cutout slashes across the monogram (echoing reference graphic style)
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.translate(384, 350);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = '#000000';
      ctx.fillRect(-380, -145, 760, 26);
      ctx.fillRect(-380, 115, 760, 26);
      ctx.restore();

      // Clean minimal identity footer at bottom of the matte white card
      ctx.textAlign = 'center';
      ctx.fillStyle = '#09090b';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.fillText(profile.displayName.toUpperCase(), 384, 696);

      ctx.fillStyle = '#ea580c';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText(profile.lanyardBadge.role, 384, 742);

      ctx.fillStyle = '#71717a';
      ctx.font = '600 19px "JetBrains Mono", monospace';
      ctx.fillText(`${profile.lanyardBadge.domain}  •  ${profile.lanyardBadge.serial}`, 384, 804);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  const createBack = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 880;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Clean minimalist back label
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 48, 768, 76);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ea580c';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.fillText(`<${profile.navbarLogo} />`, 384, 350);

      ctx.fillStyle = '#52525b';
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.fillText(profile.lanyardBadge.stackLine, 384, 412);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(194, 464, 380, 2);

      ctx.fillStyle = '#27272a';
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.fillText(profile.lanyardBadge.domain, 384, 526);

      ctx.fillStyle = '#71717a';
      ctx.font = '500 20px "JetBrains Mono", monospace';
      ctx.fillText(profile.email, 384, 570);

      // Decorative barcode strip
      ctx.fillStyle = '#18181b';
      const bars = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 3, 6, 2, 4, 2, 5, 3, 2, 6];
      let bx = 186;
      for (let i = 0; i < bars.length; i++) {
        const bw = bars[i] * 2.4;
        if (i % 2 === 0) {
          ctx.fillRect(bx, 680, bw, 58);
        }
        bx += bw + 6;
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    front: createFront(),
    back: createBack(),
  };
}

/**
 * High-contrast matte-white procedural 3D ID badge with real punched slot,
 * split metallic key-ring threading the cutout, and brushed aluminum clamp.
 */
function ProceduralCardModel() {
  const cardGeo = useMemo(() => createExtrudedBadgeGeometry(), []);
  const { front, back } = useMemo(() => createBadgeArtworkTextures(), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      front.dispose();
      back.dispose();
    };
  }, [cardGeo, front, back]);

  return (
    <group position={[0, -0.08, 0]}>
      {/* Extruded matte-white badge with real top pill cutout */}
      <mesh geometry={cardGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#f4f4f6"
          clearcoat={0.35}
          clearcoatRoughness={0.38}
          roughness={0.48}
          metalness={0.04}
        />
      </mesh>

      {/* Front artwork plane positioned below the punched cutout */}
      <mesh position={[0, -0.16, 0.032]}>
        <planeGeometry args={[1.68, 1.94]} />
        <meshPhysicalMaterial
          map={front}
          transparent
          clearcoat={0.25}
          roughness={0.42}
          metalness={0.04}
        />
      </mesh>

      {/* Back artwork plane */}
      <mesh position={[0, -0.16, -0.032]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.68, 1.94]} />
        <meshPhysicalMaterial
          map={back}
          transparent
          clearcoat={0.25}
          roughness={0.45}
          metalness={0.04}
        />
      </mesh>

      {/* Silver metallic split key-ring threading cleanly through the punched pill cutout */}
      <group position={[0, 1.18, 0]}>
        {/* Lower split ring passing through card slot */}
        <mesh position={[0, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.135, 0.021, 18, 36]} />
          <meshStandardMaterial color="#e4e4e7" metalness={0.95} roughness={0.14} />
        </mesh>

        {/* Small upper connector eyelet */}
        <mesh position={[0, 0.17, 0]}>
          <torusGeometry args={[0.06, 0.017, 14, 28]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.94} roughness={0.16} />
        </mesh>

        {/* Wide brushed-aluminum strap clamp holding the orange ribbon */}
        <RoundedBox args={[0.38, 0.19, 0.115]} radius={0.035} smoothness={4} position={[0, 0.30, 0]}>
          <meshStandardMaterial color="#e4e4e7" metalness={0.9} roughness={0.2} />
        </RoundedBox>
      </group>
    </group>
  );
}

/**
 * Loads public/assets/card.glb when verified present. Supports standard React Bits
 * card.glb mesh names (`card`, `clip`, `clamp`) as well as custom GLBs.
 */
function GlbCardModel({ url }: { url: string }) {
  const gltf = useGLTF(url) as unknown as {
    nodes: Record<string, THREE.Mesh>;
    materials: Record<string, THREE.MeshStandardMaterial>;
    scene: THREE.Group;
  };

  const hasStandardMeshes = Boolean(
    gltf.nodes?.card?.geometry && gltf.nodes?.clip?.geometry && gltf.nodes?.clamp?.geometry
  );

  if (hasStandardMeshes) {
    return (
      <group scale={2.35} position={[0, -1.25, -0.05]}>
        <mesh geometry={gltf.nodes.card.geometry}>
          <meshPhysicalMaterial
            map={gltf.materials.base?.map}
            map-anisotropy={16}
            clearcoat={1}
            clearcoatRoughness={0.15}
            roughness={0.3}
            metalness={0.5}
          />
        </mesh>
        <mesh geometry={gltf.nodes.clip.geometry} material={gltf.materials.metal} />
        <mesh geometry={gltf.nodes.clamp.geometry} material={gltf.materials.metal} />
      </group>
    );
  }

  return (
    <group scale={2.25} position={[0, -1.2, -0.05]}>
      <primitive object={gltf.scene} />
    </group>
  );
}

interface BandProps {
  hasCardGlb: boolean;
  strapTexture: THREE.Texture;
  anchorPosition: [number, number, number];
  maxSpeed?: number;
  minSpeed?: number;
}

function Band({
  hasCardGlb,
  strapTexture,
  anchorPosition,
  maxSpeed = 50,
  minSpeed = 10,
}: BandProps) {
  const band = useRef<THREE.Mesh<MeshLineGeometry, MeshLineMaterial> | null>(null);
  const fixed = useRef<LerpedRigidBody>(null);
  const j1 = useRef<LerpedRigidBody>(null);
  const j2 = useRef<LerpedRigidBody>(null);
  const j3 = useRef<LerpedRigidBody>(null);
  const card = useRef<LerpedRigidBody>(null);

  const vec = useMemo(() => new THREE.Vector3(), []);
  const ang = useMemo(() => new THREE.Vector3(), []);
  const rot = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  const segmentProps = useMemo(
    () => ({
      type: 'dynamic' as const,
      canSleep: true,
      colliders: false as const,
      angularDamping: 4,
      linearDamping: 4,
    }),
    []
  );

  const { width, height } = useThree((state) => state.size);
  const resolution = useMemo(() => new THREE.Vector2(width, height), [width, height]);
  const repeat = useMemo(() => new THREE.Vector2(-3, 1), []);

  const curve = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 0),
    ]);
    c.curveType = 'chordal';
    return c;
  }, []);

  const [dragged, setDragged] = useState<THREE.Vector3 | false>(false);
  const [hovered, setHovered] = useState(false);

  // 3 taut rope segments + spherical joint anchored directly inside the metallic clamp
  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], 0.9]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], 0.9]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], 0.9]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, 1.44, 0],
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
    return undefined;
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged && card.current) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));

      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }

    if (fixed.current && j1.current && j2.current && j3.current && card.current) {
      [j1, j2].forEach((ref) => {
        const body = ref.current;
        if (!body) return;
        const t = body.translation();
        if (!body.lerped) {
          body.lerped = new THREE.Vector3(t.x, t.y, t.z);
        }
        const target = vec.set(t.x, t.y, t.z);
        const clampedDistance = Math.max(0.1, Math.min(1, body.lerped.distanceTo(target)));
        body.lerped.lerp(
          target,
          Math.min(1, delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed)))
        );
      });

      const j3T = j3.current.translation();
      const fixedT = fixed.current.translation();

      curve.points[0].set(j3T.x, j3T.y, j3T.z);
      curve.points[1].copy(j2.current.lerped ?? new THREE.Vector3(j3T.x, j3T.y, j3T.z));
      curve.points[2].copy(j1.current.lerped ?? new THREE.Vector3(fixedT.x, fixedT.y, fixedT.z));
      curve.points[3].set(fixedT.x, fixedT.y, fixedT.z);

      band.current?.geometry.setPoints(curve.getPoints(36));

      // Gentle stabilization so the badge always turns smoothly back toward the viewer
      const angVel = card.current.angvel();
      const cardRot = card.current.rotation();
      ang.set(angVel.x, angVel.y, angVel.z);
      rot.set(cardRot.x, cardRot.y, cardRot.z);
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true);
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const target = e.target as (EventTarget & { setPointerCapture?: (id: number) => void }) | null;
    target?.setPointerCapture?.(e.pointerId);
    if (card.current) {
      const t = card.current.translation();
      setDragged(new THREE.Vector3().copy(e.point).sub(new THREE.Vector3(t.x, t.y, t.z)));
    }
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    const target = e.target as (EventTarget & { releasePointerCapture?: (id: number) => void }) | null;
    target?.releasePointerCapture?.(e.pointerId);
    setDragged(false);
  };

  return (
    <>
      <group position={anchorPosition}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.28, -0.7, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0.52, -1.45, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0.72, -2.2, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[0.85, -3.55, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[0.91, 1.26, 0.03]} />
          <group
            onPointerOver={() => setHovered(true)}
            onPointerOut={() => setHovered(false)}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          >
            {hasCardGlb ? (
              <LanyardErrorBoundary fallback={<ProceduralCardModel />}>
                <Suspense fallback={<ProceduralCardModel />}>
                  <GlbCardModel url={CARD_GLB_URL} />
                </Suspense>
              </LanyardErrorBoundary>
            ) : (
              <ProceduralCardModel />
            )}
          </group>
        </RigidBody>
      </group>

      <mesh ref={band} renderOrder={-1}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={true}
          resolution={resolution}
          useMap={1}
          map={strapTexture}
          repeat={repeat}
          lineWidth={0.68}
        />
      </mesh>
    </>
  );
}

function StaticFallbackBadge() {
  return (
    <div className="flex h-full w-full items-center justify-center p-6">
      <div className="relative w-64 rounded-3xl border border-white/20 bg-zinc-100 p-7 text-center text-zinc-900 shadow-2xl">
        <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-2xl bg-accent font-display text-5xl font-bold text-white shadow-md">
          M
        </div>
        <h3 className="font-display text-xl font-bold tracking-tight text-zinc-950">
          {profile.displayName}
        </h3>
        <p className="mt-1 font-mono text-xs font-semibold text-accent">
          {profile.lanyardBadge.role}
        </p>
        <div className="mt-4 border-t border-zinc-200 pt-3 font-mono text-[11px] text-zinc-500">
          {profile.lanyardBadge.domain}
        </div>
      </div>
    </div>
  );
}

interface LanyardProps {
  variant?: 'desktop-overlay' | 'mobile-inline';
}

export function Lanyard({ variant = 'desktop-overlay' }: LanyardProps) {
  const [hasCardGlb, setHasCardGlb] = useState(false);
  const [strapTexture, setStrapTexture] = useState<THREE.Texture | null>(null);

  // Verify whether public/assets/card.glb exists and is a genuine binary glTF file
  useEffect(() => {
    let cancelled = false;
    fetch(CARD_GLB_URL)
      .then(async (res) => {
        if (!res.ok) return false;
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('text/html')) return false;
        const buf = await res.arrayBuffer();
        if (buf.byteLength < 4) return false;
        const bytes = new Uint8Array(buf, 0, 4);
        return bytes[0] === 0x67 && bytes[1] === 0x6c && bytes[2] === 0x54 && bytes[3] === 0x46;
      })
      .then((valid) => {
        if (!cancelled) setHasCardGlb(valid);
      })
      .catch(() => {
        if (!cancelled) setHasCardGlb(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load public/assets/lanyard.png if available, otherwise use vibrant orange woven texture
  useEffect(() => {
    let cancelled = false;
    let activeTexture: THREE.Texture | null = null;

    const fallbackTex = createProceduralStrapTexture();
    activeTexture = fallbackTex;
    setStrapTexture(fallbackTex);

    const probe = new Image();
    probe.onload = () => {
      if (cancelled) return;
      const loader = new THREE.TextureLoader();
      loader.load(LANYARD_TEX_URL, (loadedTex) => {
        if (cancelled) {
          loadedTex.dispose();
          return;
        }
        loadedTex.wrapS = THREE.RepeatWrapping;
        loadedTex.wrapT = THREE.RepeatWrapping;
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.needsUpdate = true;
        fallbackTex.dispose();
        activeTexture = loadedTex;
        setStrapTexture(loadedTex);
      });
    };
    probe.src = LANYARD_TEX_URL;

    return () => {
      cancelled = true;
      activeTexture?.dispose();
    };
  }, []);

  const isDesktopOverlay = variant === 'desktop-overlay';
  const anchorPosition: [number, number, number] = isDesktopOverlay ? [2.15, 4.35, 0] : [0, 3.65, 0];
  const cameraFov = isDesktopOverlay ? 21 : 24;
  const cameraZ = isDesktopOverlay ? 13.5 : 14.2;

  return (
    <div
      className={
        isDesktopOverlay
          ? 'relative h-full w-full select-none'
          : 'relative h-[350px] w-full select-none touch-pan-y sm:h-[440px]'
      }
    >
      <LanyardErrorBoundary fallback={<StaticFallbackBadge />}>
        {strapTexture && (
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, cameraZ], fov: cameraFov }}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.setClearColor(new THREE.Color(0x000000), 0);
            }}
          >
            <ambientLight intensity={1.9} />
            <Suspense fallback={null}>
              <Physics interpolate gravity={[0, -40, 0]} timeStep={1 / 60}>
                <Band
                  hasCardGlb={hasCardGlb}
                  strapTexture={strapTexture}
                  anchorPosition={anchorPosition}
                />
              </Physics>

              <Environment blur={0.75}>
                <Lightformer
                  intensity={2.2}
                  color="white"
                  position={[0, -1, 5]}
                  rotation={[0, 0, Math.PI / 3]}
                  scale={[100, 0.1, 1]}
                />
                <Lightformer
                  intensity={3}
                  color="white"
                  position={[-1, -1, 1]}
                  rotation={[0, 0, Math.PI / 3]}
                  scale={[100, 0.1, 1]}
                />
                <Lightformer
                  intensity={3}
                  color="white"
                  position={[1, 1, 1]}
                  rotation={[0, 0, Math.PI / 3]}
                  scale={[100, 0.1, 1]}
                />
                <Lightformer
                  intensity={7}
                  color="#fff7ed"
                  position={[-10, 0, 14]}
                  rotation={[0, Math.PI / 2, Math.PI / 3]}
                  scale={[100, 10, 1]}
                />
              </Environment>
            </Suspense>
          </Canvas>
        )}
      </LanyardErrorBoundary>
    </div>
  );
}
