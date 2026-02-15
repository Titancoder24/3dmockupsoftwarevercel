import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { RefObject } from 'react';

export interface TransformState {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
}

export const getAnimationTransform = (
    type: string,
    time: number,
    initialPosition: [number, number, number] = [0, 0, 0],
    initialRotation: [number, number, number] = [0, 0, 0]
): TransformState => {
    let pos: [number, number, number] = [...initialPosition];
    let rot: [number, number, number] = [...initialRotation];
    let scale: [number, number, number] = [1, 1, 1];

    // Speed modifiers
    const slow = time * 0.5;
    const medium = time * 1;
    const fast = time * 2;

    switch (type) {
        // --- Core ---
        case 'float':
            pos[1] += Math.sin(medium) * 0.35; // Was 0.1
            rot[0] += Math.sin(medium * 0.5) * 0.15; // Was 0.02
            rot[2] += Math.cos(medium * 0.3) * 0.1;
            break;
        case 'spin':
            rot[1] += medium * 1.5; // Faster spin
            rot[0] += Math.sin(slow) * 0.1; // Add some wobble
            break;
        case 'tilt':
            rot[0] += Math.cos(medium) * 0.35; // Was 0.05
            rot[2] += Math.sin(medium) * 0.35; // Was 0.05
            pos[1] += Math.sin(medium) * 0.1;
            break;

        // --- Smooth Entry ---
        case 'fade-up':
            pos[1] += -1.5 + (Math.sin(slow) + 1) * 0.75; // Was 0.25, much bigger travel
            rot[0] += (1 - Math.sin(slow)) * 0.2; // Tilt out as it goes down
            break;
        case 'slide-right':
            pos[0] += Math.sin(slow) * 2.0; // Was 0.5
            rot[1] -= Math.sin(slow) * 0.2; // Bank into the turn
            break;
        case 'zoom-in':
            const zScale = 0.5 + (Math.sin(slow) + 1) * 0.5; // Ranges 0.5 to 1.5
            scale = [zScale, zScale, zScale];
            break;

        // --- Cinematic ---
        case 'hero-reveal':
            rot[0] += -0.5 + Math.sin(slow) * 0.5; // Deep tilt
            rot[1] += Math.sin(slow * 0.5) * 0.4; // Wide pan
            pos[2] += Math.sin(slow) * 0.8; // Deep dolly
            pos[1] += Math.sin(slow) * 0.2;
            break;
        case 'dutch-angle':
            rot[2] += Math.sin(slow) * 0.4 + 0.2; // Heavy tilt (max 0.6 rad)
            rot[1] += Math.sin(medium) * 0.2;
            break;
        case 'pan-cinematic':
            rot[1] += Math.sin(slow) * 0.8; // Wide 45 degree+ pan
            pos[0] += Math.sin(slow) * 0.5;
            break;
        case 'orbit-slow':
            rot[1] += slow * 0.8;
            rot[0] = Math.sin(slow) * 0.2;
            pos[1] += Math.sin(medium) * 0.2;
            break;
        case 'orbit-fast':
            rot[1] += fast * 1.5;
            rot[2] = Math.sin(medium) * 0.3; // Barrel roll feel
            break;
        case 'turn-reveal':
            rot[1] += Math.PI / 2 + Math.sin(medium) * 1.2; // Full 90 deg + wide swing
            pos[2] -= Math.abs(Math.sin(medium)) * 0.5; // Push back on edges
            break;

        // --- Product/SaaS ---
        case 'hover-card':
            pos[1] += Math.sin(medium) * 0.25; // Was 0.05
            rot[0] += Math.sin(medium) * 0.15; // Was 0.02
            rot[2] += Math.cos(medium) * 0.1;
            break;
        case 'stack-glide':
            pos[0] += Math.sin(medium) * 0.6; // Was 0.1
            pos[1] += Math.cos(medium) * 0.4; // Was 0.1
            rot[2] -= Math.sin(medium) * 0.1;
            break;
        case 'flip-x':
            rot[0] += medium * 2;
            pos[1] += Math.sin(medium * 2) * 0.2; // Bob while flipping
            break;
        case 'flip-y':
            rot[1] += medium * 2;
            pos[2] += Math.sin(medium * 2) * 0.5; // Zoom while flipping
            break;
        case 'pop-up':
            const popScale = 0.5 + Math.max(0, Math.sin(fast) * 1.0); // 0.5 to 1.5
            scale = [popScale, popScale, popScale];
            pos[1] += (popScale - 1) * 0.5;
            break;
        case 'feature-highlight':
            const highlight = (Math.sin(fast) + 1) * 0.5; // 0 to 1
            rot[1] += highlight * 0.5;
            const hScale = 1 + highlight * 0.4; // 1 to 1.4
            scale = [hScale, hScale, hScale];
            pos[2] += highlight * 0.5;
            break;
        case 'scroll-down':
            pos[1] -= (time % 2.5) * 1.5; // Much longer scroll
            rot[0] = 0.1;
            break;

        // --- Dynamic ---
        case 'bounce-entry':
            pos[1] += Math.abs(Math.sin(fast)) * 1.2; // High bounce
            scale[1] = 1 + Math.cos(fast) * 0.2; // Squash/Stretch
            scale[0] = 1 - Math.cos(fast) * 0.1;
            break;
        case 'elastic':
            scale[0] = 1 + Math.sin(fast) * 0.3;
            scale[1] = 1 + Math.cos(fast) * 0.3;
            rot[2] = Math.sin(fast) * 0.1;
            break;
        case 'wobble':
            rot[2] = Math.sin(fast) * 0.35;
            rot[0] = Math.cos(fast) * 0.35;
            pos[0] += Math.sin(fast * 0.5) * 0.2;
            break;
        case 'jelly':
            scale[0] = 1 + Math.sin(fast * 2) * 0.25;
            scale[1] = 1 - Math.sin(fast * 2) * 0.25;
            scale[2] = 1 + Math.sin(fast * 2) * 0.25;
            rot[2] = Math.sin(fast) * 0.1;
            break;
        case 'swing':
            rot[2] = Math.sin(medium) * 0.6; // Deep swing
            pos[0] += Math.sin(medium) * 0.5;
            break;
        case 'tada':
            const tada = Math.sin(fast * 3);
            scale = [1 + Math.abs(tada) * 0.3, 1 + Math.abs(tada) * 0.3, 1 + Math.abs(tada) * 0.3];
            rot[2] = tada * 0.2;
            rot[1] = tada * 0.1;
            break;
        case 'heartbeat':
            const beat = Math.pow(Math.sin(fast), 4);
            scale = [1 + beat * 0.4, 1 + beat * 0.4, 1 + beat * 0.4]; // Big throb
            break;

        // --- Professional ---
        case 'iso-float':
            rot[0] = Math.PI / 6;
            rot[1] = Math.PI / 4 + Math.sin(slow) * 0.15;
            pos[1] += Math.sin(medium) * 0.3; // Higher float
            scale = [0.9, 0.9, 0.9]; // Slightly smaller to fit frame
            break;
        case 'quarter-turn':
            rot[1] += Math.floor(time) * (Math.PI / 2);
            scale = [0.8 + (time % 1) * 0.2, 0.8 + (time % 1) * 0.2, 0.8 + (time % 1) * 0.2]; // Pulse with turn
            break;
        case 'side-peek':
            pos[0] += Math.sin(medium) * 2.0; // Waaay off screen
            rot[1] += Math.sin(medium) * 0.5;
            break;
        case 'diagonal-drop':
            pos[0] += Math.sin(medium) * 0.8;
            pos[1] += Math.sin(medium) * 0.8;
            rot[2] += Math.sin(medium) * 0.2;
            break;
        case 'spiral-up':
            pos[1] += (time % 2) * 1.5 - 0.75;
            rot[1] += fast * 2;
            pos[0] += Math.sin(fast) * 0.3; // Wider spiral
            pos[2] += Math.cos(fast) * 0.3;
            break;

        // --- Abstract ---
        case 'figure-8':
            pos[0] += Math.sin(medium) * 1.0;
            pos[1] += Math.sin(medium * 2) * 0.5;
            rot[1] += Math.cos(medium) * 0.3;
            break;
        case 'pendulum':
            rot[2] = Math.sin(medium) * 0.8;
            pos[0] = Math.sin(medium) * 1.5;
            pos[1] -= Math.abs(Math.sin(medium)) * 0.5; // Arc path
            break;
        case 'corkscrew':
            pos[2] += Math.sin(medium) * 1.0;
            rot[2] += medium * 2;
            break;
        case 'wave':
            rot[0] = Math.sin(medium) * 0.3;
            rot[2] = Math.cos(medium) * 0.3;
            pos[1] += Math.sin(medium * 1.5) * 0.4;
            pos[0] += Math.cos(medium * 0.8) * 0.2;
            break;
        case 'zig-zag':
            pos[0] += Math.sin(fast) > 0 ? 0.4 : -0.4;
            pos[1] += Math.cos(fast) > 0 ? 0.4 : -0.4;
            rot[2] += Math.sin(fast) * 0.2;
            break;

        // --- Intense ---
        case 'glitch-motion':
            if (Math.random() > 0.8) {
                pos[0] += (Math.random() - 0.5) * 0.4;
                pos[1] += (Math.random() - 0.5) * 0.4;
                scale = [1 + Math.random() * 0.2, 1 - Math.random() * 0.2, 1];
            }
            break;
        case 'hyper-spin':
            rot[1] += time * 20;
            rot[0] += time * 10;
            scale = [1 + Math.sin(fast) * 0.2, 1 + Math.sin(fast) * 0.2, 1 + Math.sin(fast) * 0.2];
            break;
        case 'shake':
            pos[0] += Math.sin(time * 50) * 0.1;
            pos[1] += Math.cos(time * 45) * 0.1;
            rot[2] += Math.sin(time * 30) * 0.1;
            break;
        case 'vibrate':
            scale = [1 + Math.random() * 0.1, 1 + Math.random() * 0.1, 1 + Math.random() * 0.1];
            pos[0] += (Math.random() - 0.5) * 0.05;
            break;

        // --- Presentation ---
        case 'present-left':
            rot[1] = -0.5 + Math.sin(slow) * 0.4;
            pos[0] -= 0.5;
            break;
        case 'present-right':
            rot[1] = 0.5 + Math.sin(slow) * 0.4;
            pos[0] += 0.5;
            break;
        case 'expand':
            scale = [1 + Math.sin(slow) * 0.6, 1 + Math.sin(slow) * 0.6, 1 + Math.sin(slow) * 0.6];
            rot[1] += slow * 0.2;
            break;
        case 'contract':
            scale = [0.6 + Math.sin(slow) * 0.3, 0.6 + Math.sin(slow) * 0.3, 0.6 + Math.sin(slow) * 0.3];
            rot[1] -= slow * 0.2;
            break;

        // --- PREMIUM: SaaS Explainer (World-Class) ---
        case 'saas-orbiter':
            // Elegant, slow, wide orbit for product showcase
            rot[1] += slow * 0.4;
            rot[0] = Math.sin(slow * 0.5) * 0.15;
            pos[1] += Math.sin(medium) * 0.15;
            break;
        case 'app-launch-pop':
            // Fast scale up with overshoot
            const launch = Math.min(1, time * 2);
            const launchScale = 1 + Math.sin(launch * Math.PI) * 0.2; // Pop effect
            scale = [launchScale, launchScale, launchScale];
            pos[1] += (1 - Math.cos(launch * Math.PI)) * 0.5;
            break;
        case 'dashboard-tilt':
            // Follows mouse-like movement (simulated)
            rot[1] = Math.sin(medium * 0.5) * 0.3;
            rot[0] = Math.cos(medium * 0.3) * 0.2;
            break;
        case 'ui-scroll-reveal':
            // Simulates scrolling down a UI
            pos[1] += 1.5 - (time % 3); // Continuous scroll down
            rot[0] = 0.1;
            break;
        case 'notification-pop':
            // Quick successive pops
            const popTime = (fast * 2) % Math.PI;
            const notifScale = 1 + Math.sin(popTime) * 0.1;
            scale = [notifScale, notifScale, notifScale];
            break;
        case 'card-fan-reveal':
            // Fanning out motion
            rot[2] = -0.2 + (Math.sin(slow) + 1) * 0.2;
            pos[0] += Math.sin(slow) * 0.2;
            break;
        case 'smooth-axis-spin':
            // Perfectly smooth, frictionless spin
            rot[1] += time * 0.8;
            break;
        case 'hero-float-pro':
            // Complex multi-axis float
            pos[1] += Math.sin(medium) * 0.2;
            rot[0] += Math.sin(medium * 0.7) * 0.05;
            rot[1] += Math.cos(medium * 0.4) * 0.05;
            rot[2] += Math.sin(medium * 0.2) * 0.03;
            break;

        // --- PREMIUM: VFX / Crazy (Creative) ---
        case 'pixel-assemble':
            // Scale from 0 to 1 with jitter
            const assemble = Math.min(1, time * 0.5);
            scale = [assemble, assemble, assemble];
            if (assemble < 1) {
                pos[0] += (Math.random() - 0.5) * 0.2;
                pos[1] += (Math.random() - 0.5) * 0.2;
            }
            break;
        case 'digital-noise':
            // High frequency position jitter
            pos[0] += (Math.random() - 0.5) * 0.05;
            pos[1] += (Math.random() - 0.5) * 0.05;
            pos[2] += (Math.random() - 0.5) * 0.05;
            break;
        case 'hologram-pulse':
            // Opacity/Scale pulse (Material opacity handled separately, here scale)
            const pulse = 1 + Math.sin(fast * 5) * 0.02;
            scale = [pulse, pulse, pulse];
            pos[1] += (Math.random() - 0.5) * 0.01;
            break;
        case 'cyber-glitch-heavy':
            // Big random jumps
            if (Math.random() > 0.85) {
                pos[0] += (Math.random() - 0.5) * 0.8;
                rot[2] += (Math.random() - 0.5) * 0.5;
            }
            break;
        case 'warp-speed':
            // Stretching capability
            scale[2] = 1 + time * 2; // Stretch in Z
            pos[2] += time * 5; // Fly forward fast
            break;
        case 'quantum-float':
            // Teleporting float
            if (Math.floor(time * 2) % 2 === 0) {
                pos[0] += 0.2;
            } else {
                pos[0] -= 0.2;
            }
            pos[1] += Math.sin(medium) * 0.2;
            break;
        case 'matrix-rain':
            // Vertical jitter
            pos[1] += (Math.random() - 0.5) * 0.1;
            break;
        case 'neon-flicker':
            // Scale flicker
            if (Math.random() > 0.5) scale = [1.02, 1.02, 1.02];
            break;
        case 'rgb-split-shake':
            // Violent shake
            pos[0] += Math.sin(time * 100) * 0.05;
            break;
        case 'liquid-metal':
            // Smooth morphing like motion
            scale[0] = 1 + Math.sin(medium) * 0.1;
            scale[1] = 1 + Math.cos(medium) * 0.1;
            rot[0] += Math.sin(medium) * 0.1;
            break;
        case 'dimension-jump':
            // Scale in and out rapidly
            scale = [Math.abs(Math.sin(medium)), Math.abs(Math.sin(medium)), Math.abs(Math.sin(medium))];
            break;
        case 'time-stop':
            // Freezes periodically
            if (Math.sin(medium) > 0) {
                rot[1] += time;
            }
            break;
        case 'gravity-loss':
            // Drifts up constantly
            pos[1] += time * 0.2;
            rot[0] += time * 0.1;
            rot[2] += time * 0.05;
            break;
    }


    return { position: pos, rotation: rot, scale };
};

export const useMockupAnimation = (
    group: RefObject<THREE.Group | null>,
    isMoving: boolean,
    animationType: string,
    initialPosition: [number, number, number] = [0, 0, 0],
    initialRotation: [number, number, number] = [0, 0, 0]
) => {
    useFrame((state) => {
        if (!group.current || !isMoving) return;

        const time = state.clock.elapsedTime;
        const transform = getAnimationTransform(animationType, time, initialPosition, initialRotation);

        group.current.position.set(...transform.position);
        group.current.rotation.set(...transform.rotation);
        group.current.scale.set(...transform.scale);
    });
};
