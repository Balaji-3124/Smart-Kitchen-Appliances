
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useAnimations, useGLTF } from "@react-three/drei";

type RobotEntryProps = {
  onChatNow: () => void;
};

function KikoModel() {
  const { scene, animations } = useGLTF("/models/kiko.glb");

  const motionRef = useRef<THREE.Group>(null);
  const rotationRef = useRef<THREE.Group>(null);
  const elapsed = useRef(0);

  const walkDuration = 3.0;
  const turnDuration = 0.5;
  const talkDuration = 3.5;
  const fadeDuration = 0.35;

  const model = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDimension = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.8 / maxDimension;

    return {
      scale,
      position: [
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      ] as [number, number, number],
    };
  }, [scene]);

  const cleanAnimations = useMemo(() => {
    return animations.map((clip) => {
      if (clip.name !== "KIKO_Walk") return clip;

      const cleanedTracks = clip.tracks.filter(
        (track) => !track.name.match(/(Hips|Root)\.position$/i)
      );

      return new THREE.AnimationClip(
        clip.name,
        clip.duration,
        cleanedTracks
      );
    });
  }, [animations]);

  const { actions } = useAnimations(cleanAnimations, scene);

  useEffect(() => {
    const walk = actions["KIKO_Walk"];
    const idle = actions["KIKO_Breathing_Idle"];
    const talking = actions["KIKO_Talking"];

    if (!walk || !idle || !talking) {
      console.error("KIKO animations missing:", Object.keys(actions));
      return;
    }

    Object.values(actions).forEach((action) => action?.stop());

    elapsed.current = 0;

    walk.reset();
    walk.enabled = true;
    walk.setEffectiveTimeScale(1);
    walk.setEffectiveWeight(1);
    walk.setLoop(THREE.LoopRepeat, Infinity);
    walk.play();

    idle.reset();
    idle.enabled = true;
    idle.setEffectiveWeight(0);
    idle.setLoop(THREE.LoopRepeat, Infinity);
    idle.play();

    talking.reset();
    talking.enabled = true;
    talking.setEffectiveWeight(0);
    talking.setLoop(THREE.LoopRepeat, Infinity);
    talking.play();

    return () => {
      Object.values(actions).forEach((action) => action?.stop());
    };
  }, [actions]);

  useFrame((state, delta) => {
    if (!motionRef.current || !rotationRef.current) return;

    elapsed.current += delta;

    const walkProgress = THREE.MathUtils.clamp(
      elapsed.current / walkDuration,
      0,
      1
    );

    const smoothWalk =
      walkProgress * walkProgress * (3 - 2 * walkProgress);

    const startX = state.viewport.width / 2 + 2;

    // Responsive robot position
    const isMobile = state.size.width < 640;

    const targetX =
      state.viewport.width * (isMobile ? 0.34 : 0.29);

    motionRef.current.scale.setScalar(isMobile ? 0.82 : 1);

    motionRef.current.position.x = THREE.MathUtils.lerp(
      startX,
      targetX,
      smoothWalk
    );

    // Robot vertical position
    motionRef.current.position.y = 0.95;

    const idleProgress = THREE.MathUtils.clamp(
      (elapsed.current - walkDuration + fadeDuration) / fadeDuration,
      0,
      1
    );

    const walk = actions["KIKO_Walk"];
    const idle = actions["KIKO_Breathing_Idle"];
    const talking = actions["KIKO_Talking"];

    const turnProgress = THREE.MathUtils.clamp(
      (elapsed.current - walkDuration) / turnDuration,
      0,
      1
    );

    const smoothTurn =
      turnProgress * turnProgress * (3 - 2 * turnProgress);

    rotationRef.current.rotation.y = THREE.MathUtils.lerp(
      -Math.PI / 2,
      0,
      smoothTurn
    );

    const talkStart = walkDuration + turnDuration;

    const talkIn = THREE.MathUtils.clamp(
      (elapsed.current - talkStart) / fadeDuration,
      0,
      1
    );

    const talkOut = THREE.MathUtils.clamp(
      (talkStart + talkDuration - elapsed.current) / fadeDuration,
      0,
      1
    );

    const talkWeight = Math.min(talkIn, talkOut);

    if (walk && idle && talking) {
      walk.setEffectiveWeight(1 - idleProgress);
      idle.setEffectiveWeight(idleProgress * (1 - talkWeight));
      talking.setEffectiveWeight(talkWeight);
    }
  });

  return (
    <group ref={motionRef}>
      <group ref={rotationRef} rotation={[0, -Math.PI / 2, 0]}>
        <group scale={model.scale} position={model.position}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}

function RobotScene() {
  return (
    <>
      <ambientLight intensity={1.2} />

      <directionalLight position={[3, 5, 5]} intensity={2} />

      <pointLight
        position={[-3, 2, 3]}
        intensity={1.5}
        color="#E85629"
      />

      <pointLight
        position={[3, 1, -3]}
        intensity={1}
        color="#8ABEFF"
      />

      <Environment preset="studio" />

      <KikoModel />
    </>
  );
}

export default function RobotEntry({ onChatNow }: RobotEntryProps) {
  const [showWelcome, setShowWelcome] = useState(false);
  const [typedText, setTypedText] = useState("");

  const welcomeText =
    "Hi there! 👋 Welcome to SmartKitchen.\nHow can I help you today?";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowWelcome(true);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showWelcome) return;

    let index = 0;
    setTypedText("");

    const typingTimer = window.setInterval(() => {
      index++;

      setTypedText(welcomeText.slice(0, index));

      if (index >= welcomeText.length) {
        window.clearInterval(typingTimer);
      }
    }, 38);

    return () => window.clearInterval(typingTimer);
  }, [showWelcome]);

  return (
    <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">

      {/* KIKO 3D ROBOT */}
      <div className="pointer-events-none absolute inset-0">
        <Canvas
          className="pointer-events-none"
          orthographic
          camera={{
            position: [0, 0, 10],
            zoom: 85,
            near: 0.1,
            far: 1000,
          }}
          dpr={1}
          gl={{
            alpha: true,
            antialias: false,
            powerPreference: "low-power",
            failIfMajorPerformanceCaveat: false,
          }}
        >
          <RobotScene />
        </Canvas>
      </div>

      {/* KIKO WELCOME SPEECH CLOUD */}
      <div
        className={`pointer-events-none absolute right-[5%] top-[2%] z-50
          origin-top-right scale-[0.78] sm:scale-90 lg:scale-100
          transition-[opacity,transform] duration-700 ease-out
          ${
            showWelcome
              ? "translate-y-0 opacity-100"
              : "translate-y-4 opacity-0"
          }`}
      >
        <div
          className="relative flex h-[150px] w-[320px] flex-col
            rounded-[26px] border border-white/70
            bg-white/95 px-5 py-4
            shadow-[0_12px_40px_rgba(0,0,0,0.13)]
            backdrop-blur-md"
        >
          <div className="mb-2 flex shrink-0 items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#E85629]" />

            <span className="text-xs font-bold tracking-[0.15em] text-[#E85629]">
              KIKO
            </span>
          </div>

          <p
            className="min-h-0 flex-1 whitespace-pre-line overflow-hidden
              text-sm font-semibold leading-6 text-[#202120]"
          >
            {typedText}

            {typedText.length < welcomeText.length && showWelcome && (
              <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#E85629] align-middle" />
            )}
          </p>

          <button
            type="button"
            onClick={onChatNow}
            className="pointer-events-auto mt-2 w-full shrink-0
              rounded-full bg-[#E85629] px-4 py-2
              text-sm font-semibold text-white
              shadow-sm transition-colors duration-200
              hover:bg-[#cf4821] active:scale-[0.98]"
          >
            Chat Now
          </button>

          <div
            className="absolute -bottom-2 left-8 h-5 w-5
              rotate-45 border-b border-r
              border-white/70 bg-white/95"
          />
        </div>
      </div>
    </div>
  );
}

useGLTF.preload("/models/kiko.glb");
