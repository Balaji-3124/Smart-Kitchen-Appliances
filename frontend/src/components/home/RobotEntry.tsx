"use client";

import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import * as THREE from "three";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

import { Canvas, useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";



import { accountsApi } from "@/lib/api/accounts";
import type { Profile } from "@/types/api";

const FRONT_YAW = Math.PI;
const WALK_YAW = FRONT_YAW + Math.PI / 2;

const WALK_SECONDS = 4;
const TURN_SECONDS = 0.4;
const TALK_SECONDS = 3.5;
const FADE_SECONDS = 0.3;

type RobotAnchor = {
  x: number;
  y: number;
};

type CloudPosition = {
  left: number;
  top: number;
  tailTop: number;
};

function KikoModel({
  onArrival,
  onAnchor,
}: {
  onArrival: () => void;
  onAnchor: (anchor: RobotAnchor) => void;
}) {
  const { scene, animations } = useGLTF("/models/kiko.glb");

  const motionRef = useRef<THREE.Group>(null);
  const rotationRef = useRef<THREE.Group>(null);

  const elapsed = useRef(0);
  const arrived = useRef(false);

  const headPosition = useMemo(
    () => new THREE.Vector3(),
    []
  );

  // Clone the skinned model instead of modifying the cached GLB scene.
  const model = useMemo(() => {
    const clonedScene = cloneSkeleton(scene) as THREE.Group;

    clonedScene.updateMatrixWorld(true);

    const bounds = new THREE.Box3().setFromObject(clonedScene);

    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());

    const scale = 2.8 / (size.y || 1);

    return {
      scene: clonedScene,
      scale,
      position: [
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      ] as [number, number, number],

      anchorY: ((bounds.max.y - center.y) * scale) * 0.82,
    };
  }, [scene]);

  // Remove root motion from the walk clip.
  // Keep the leg, arm and other skeletal animation tracks.
  const clips = useMemo(
    () =>
      animations.map((clip) => {
        if (clip.name !== "KIKO_Walk") {
          return clip;
        }

        const inPlaceWalk = clip.clone();

        inPlaceWalk.tracks = inPlaceWalk.tracks.filter(
          (track) => {
            const isPositionTrack =
              /\.position$/i.test(track.name);

            const isRootTrack =
              /(?:hips|root|armature)\.position$/i.test(
                track.name
              );

            return !(isPositionTrack && isRootTrack);
          }
        );

        return inPlaceWalk;
      }),
    [animations]
  );

  const { actions } = useAnimations(clips, model.scene);

  useEffect(() => {
    elapsed.current = 0;
    arrived.current = false;

    const animationNames = [
      "KIKO_Walk",
      "KIKO_Breathing_Idle",
      "KIKO_Talking",
    ] as const;

    for (const name of animationNames) {
      const action = actions[name];

      if (!action) continue;

      action.reset();
      action.enabled = true;
      action.setLoop(THREE.LoopRepeat, Infinity);

      action.setEffectiveWeight(
        name === "KIKO_Walk" ? 1 : 0
      );

      action.play();
    }

    return () => {
      Object.values(actions).forEach((action) => {
        action?.stop();
      });
    };
  }, [actions]);

  useFrame((state, delta) => {
    if (!motionRef.current || !rotationRef.current) {
      return;
    }

    elapsed.current += delta;

    const t = elapsed.current;

    const clamp = (n: number) =>
      THREE.MathUtils.clamp(n, 0, 1);

    const smooth = (n: number) =>
      n * n * (3 - 2 * n);

    const { width, height } = state.viewport;

    // Mobile: below 768px.
    // Medium: 768px to below 1024px.
    // Desktop: 1024px and above.
    const isMobile = state.size.width < 768;

    const isMedium =
      state.size.width >= 768 && state.size.width < 1024;

    // Keep the existing robot sizes.
    const robotHeight = isMobile
      ? Math.min(height * 0.94, 192)
      : isMedium
        ? Math.min(height * 0.94, 192)
        : height * 0.98;

    const targetX = isMobile
      ? width * 0.11
      : isMedium
        ? width * 0.14
        : width * 0.18;

    // Actual horizontal movement throughout the walk.
    // Linear progress avoids slow movement at the beginning
    // and end while the walking animation is still playing.
    const walk = clamp(t / WALK_SECONDS);

    const turn = smooth(
      clamp((t - WALK_SECONDS) / TURN_SECONDS)
    );

    // Keep the existing robot dimensions.
    motionRef.current.scale.setScalar(robotHeight / 2.8);

    // Start outside the right edge of the canvas.
    const startX = width / 2 + robotHeight;

    // Stop at the responsive target position.
    const currentX = THREE.MathUtils.lerp(
      startX,
      targetX,
      walk
    );

    // Move the entire robot group, not just its skeleton.
    motionRef.current.position.set(
      currentX,
      -height / 2 + robotHeight / 2,
      0
    );

    // Turn towards the visitor after reaching the stopping position.
    rotationRef.current.rotation.y = THREE.MathUtils.lerp(
      WALK_YAW,
      FRONT_YAW,
      turn
    );

    const idle = clamp(
      (t - WALK_SECONDS + FADE_SECONDS) / FADE_SECONDS
    );

    const talkStart = WALK_SECONDS + TURN_SECONDS;

    const talk = Math.min(
      clamp((t - talkStart) / FADE_SECONDS),
      clamp(
        (talkStart + TALK_SECONDS - t) / FADE_SECONDS
      )
    );

    actions["KIKO_Walk"]?.setEffectiveWeight(1 - idle);

    actions["KIKO_Breathing_Idle"]?.setEffectiveWeight(
      idle * (1 - talk)
    );

    actions["KIKO_Talking"]?.setEffectiveWeight(talk);

    // Notify the parent only after the walk and turn finish.
    if (walk >= 1 && turn >= 1 && !arrived.current) {
      arrived.current = true;
      onArrival();
    }

    // Project the robot's upper-body position into canvas pixels.
    if (arrived.current) {
      headPosition.set(0, model.anchorY, 0);

      rotationRef.current.localToWorld(headPosition);

      headPosition.project(state.camera);

      const anchor = {
        x: ((headPosition.x + 1) / 2) * state.size.width,
        y: ((1 - headPosition.y) / 2) * state.size.height,
      };

      onAnchor(anchor);
    }
  });

  return (
    <group ref={motionRef}>
      <group
        ref={rotationRef}
        rotation={[0, WALK_YAW, 0]}
      >
        <group
          scale={model.scale}
          position={model.position}
        >
          <primitive object={model.scene} />
        </group>
      </group>
    </group>
  );
}

export default function RobotEntry() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const [showWelcome, setShowWelcome] = useState(false);

  const [entryComplete, setEntryComplete] = useState(false);

  // Restart the canvas whenever Home becomes active again.
  const [entryKey, setEntryKey] = useState(0);

  const [typedText, setTypedText] = useState("");

  const [profile, setProfile] = useState<Profile | null>(null);

  const [anchor, setAnchor] = useState<RobotAnchor | null>(
    null
  );

  const [isMobile, setIsMobile] = useState(false);
  const [isMedium, setIsMedium] = useState(false);

  const [cloudWidth, setCloudWidth] = useState(148);

  const [cloudPosition, setCloudPosition] =
    useState<CloudPosition | null>(null);

  // Same display name logic as the Header.
  const username =
    profile?.full_name?.trim() ||
    profile?.email?.split("@")[0] ||
    "";

  // Dynamic welcome message based on login status.
  const welcomeText = username
    ? `Hii ${username}! 👋 Let's make your kitchen smarter😎`
    : "Hi there! 👋 Let’s make your kitchen smarter😎";

  // Load the logged-in user's profile.
  useEffect(() => {
    let live = true;
    let requestId = 0;

    async function loadProfile() {
      const currentRequest = ++requestId;

      if (!localStorage.getItem("ska_access")) {
        if (live) setProfile(null);
        return;
      }

      try {
        const data = await accountsApi.profile();

        if (live && currentRequest === requestId) {
          setProfile(data);
        }
      } catch {
        if (live && currentRequest === requestId) {
          setProfile(null);
        }
      }
    }

    void loadProfile();

    window.addEventListener("ska-auth-changed", loadProfile);
    window.addEventListener("storage", loadProfile);

    return () => {
      live = false;

      window.removeEventListener(
        "ska-auth-changed",
        loadProfile
      );

      window.removeEventListener("storage", loadProfile);
    };
  }, []);

  // Reset the previous entry before the Home page is painted.
  useLayoutEffect(() => {
    setShowWelcome(false);
    setEntryComplete(false);
    setTypedText("");
    setAnchor(null);
    setCloudPosition(null);
    setCloudWidth(148);

    setEntryKey((previous) => previous + 1);
  }, []);

  // Show the cloud only after the robot has stopped and turned.
  useEffect(() => {
    if (!entryComplete) return;

    const timer = window.setTimeout(() => {
      setShowWelcome(true);
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [entryComplete, entryKey]);

  // Detect mobile, medium and desktop viewport sizes.
  useEffect(() => {
    const updateViewport = () => {
      const width = window.innerWidth;

      setIsMobile(width < 768);
      setIsMedium(width >= 768 && width < 1024);
    };

    updateViewport();

    const observer = new ResizeObserver(updateViewport);

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    window.addEventListener("resize", updateViewport);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  // Typing effect.
  useEffect(() => {
    if (!entryComplete || !showWelcome) return;

    let index = 0;

    // Keep emojis intact during typing.
    const characters = Array.from(welcomeText);

    setTypedText("");

    const timer = window.setInterval(() => {
      index++;

      setTypedText(characters.slice(0, index).join(""));

      if (index >= characters.length) {
        window.clearInterval(timer);
      }
    }, 30);

    return () => {
      window.clearInterval(timer);
    };
  }, [entryComplete, showWelcome, welcomeText]);

  // Calculate speech cloud placement relative to the robot's head.
  useEffect(() => {
    if (!entryComplete || !showWelcome || !anchor) return;

    const container = containerRef.current;
    const bubble = bubbleRef.current;

    if (!container || !bubble) return;

    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    if (!containerWidth || !containerHeight) return;

    const gap = isMobile ? 44 : isMedium ? 65 : 65;

    const preferredWidth = isMobile
      ? 180
      : isMedium
        ? 230
        : 230;

    // Mobile: space to the left of KIKO.
    // Medium and desktop: space to the right of KIKO.
    const availableWidth = isMobile
      ? anchor.x - gap - 8
      : containerWidth - anchor.x - gap - 8;

    const nextWidth = Math.max(
      112,
      Math.min(preferredWidth, availableWidth)
    );

    if (Math.abs(nextWidth - cloudWidth) > 1) {
      setCloudWidth(nextWidth);
      return;
    }

    const bubbleHeight = bubble.offsetHeight;

    if (!bubbleHeight) return;

    let left = isMobile
      ? anchor.x - bubble.offsetWidth - gap
      : anchor.x + gap;

    // Keep the complete cloud inside its container.
    left = THREE.MathUtils.clamp(
      left,
      8,
      Math.max(8, containerWidth - bubble.offsetWidth - 8)
    );

    const desiredTop =
      anchor.y - bubbleHeight * 0.42 + (isMobile ? -40 : -20);

    const top = THREE.MathUtils.clamp(
      desiredTop,
      isMobile ? -40 : -44,
      Math.max(4, containerHeight - bubbleHeight - 4)
    );

    const tailTop = THREE.MathUtils.clamp(
      anchor.y - top - 8,
      16,
      Math.max(16, bubbleHeight - 24)
    );

    setCloudPosition({
      left,
      top,
      tailTop,
    });
  }, [
    anchor,
    entryComplete,
    showWelcome,
    isMobile,
    isMedium,
    cloudWidth,
    typedText,
  ]);

  // Recalculate when the cloud or its parent changes size.
  useEffect(() => {
    if (!showWelcome) return;

    const container = containerRef.current;
    const bubble = bubbleRef.current;

    if (!container || !bubble) return;

    const observer = new ResizeObserver(() => {
      if (anchor) {
        setAnchor({ ...anchor });
      }
    });

    observer.observe(container);
    observer.observe(bubble);

    return () => observer.disconnect();
  }, [showWelcome, anchor]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none relative z-10 h-full w-full overflow-visible"
    >
      {/* Transparent Three.js canvas */}
      <div className="absolute inset-0 z-0 overflow-visible">
        <Canvas
          key={entryKey}
          orthographic
          camera={{
            position: [0, 0, 10],
            zoom: 1,
            near: 0.1,
            far: 1000,
          }}
          dpr={[1, 1.5]}
          gl={{
            alpha: true,
            antialias: true,
            premultipliedAlpha: false,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.autoClear = true;
          }}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            background: "transparent",
          }}
        >
          <ambientLight intensity={1.2} />

          <directionalLight
            position={[3, 5, 5]}
            intensity={2}
          />

          <pointLight
            position={[-3, 2, 3]}
            intensity={1.5}
            color="#E85629"
          />

          <Suspense fallback={null}>
            <KikoModel
              onArrival={() => setEntryComplete(true)}
              onAnchor={(nextAnchor) => {
                setAnchor((previous) => {
                  if (
                    previous &&
                    Math.abs(previous.x - nextAnchor.x) < 0.5 &&
                    Math.abs(previous.y - nextAnchor.y) < 0.5
                  ) {
                    return previous;
                  }

                  return nextAnchor;
                });
              }}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Dynamic welcome cloud */}
      {entryComplete && showWelcome && anchor && (
        <div
          ref={bubbleRef}
          className={`
            absolute z-20
            rounded-[22px]
            border border-[#E85629]/35
            bg-[#FFFCF5]
            px-3.5 py-3
            text-[#29231F]
            shadow-[0_8px_24px_rgba(91,52,30,0.16)]
            ${isMobile ? "w-[148px]" : ""}
          `}
          style={{
            left: cloudPosition?.left ?? 0,
            top: cloudPosition?.top ?? 0,
            width: cloudWidth,
            visibility: cloudPosition ? "visible" : "hidden",
          }}
        >
          {/* Tail points towards KIKO */}
{/* Tail points towards KIKO */}
{/* Speech bubble pointer */}
<div
  aria-hidden="true"
  className={`absolute h-4 w-3 ${
    isMobile ? "-right-[11px]" : "-left-[11px]"
  }`}
  style={{
    top: cloudPosition?.tailTop ?? 24,
    backgroundColor: "rgba(232, 86, 41, 0.35)",
    clipPath: isMobile
      ? "polygon(0 0, 100% 50%, 0 100%)"
      : "polygon(100% 0, 0 50%, 100% 100%)",
  }}
>
  <div
    className="absolute inset-0 bg-[#FFFCF5]"
    style={{
      clipPath: isMobile
        ? "polygon(0 8%, 88% 50%, 0 92%)"
        : "polygon(100% 8%, 12% 50%, 100% 92%)",
    }}
  />
</div>

          <div className="relative">
            <span className="mb-1.5 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[1.5px] text-[#C7441C]">
              <span className="h-2 w-2 rounded-full bg-[#E85629]" />
              KIKO
            </span>

            <p className="whitespace-pre-line break-words text-xs font-medium leading-snug lg:text-sm">
              {typedText}
            </p>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("ska-open-kiko"))}
              className="
                pointer-events-auto
                mt-2.5 inline-flex items-center gap-1
                rounded-full
                bg-brand
                px-3 py-1
                text-xs font-semibold
                text-white
                transition
                hover:bg-brand-hover
              "
            >
              Chat now <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

useGLTF.preload("/models/kiko.glb");