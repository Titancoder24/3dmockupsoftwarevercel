
import React, { useRef, useMemo, Suspense, useEffect } from 'react'
import { RoundedBox, useTexture, useVideoTexture } from '@react-three/drei'
import * as THREE from 'three'
import { useMockupAnimation } from './AnimationLogic';

// --- Utils ---
function shadeColor(color: string, percent: number) {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = Math.round(R * (100 + percent) / 100);
    G = Math.round(G * (100 + percent) / 100);
    B = Math.round(B * (100 + percent) / 100);

    R = (R < 255) ? R : 255;
    G = (G < 255) ? G : 255;
    B = (B < 255) ? B : 255;

    const RR = ((R.toString(16).length === 1) ? "0" + R.toString(16) : R.toString(16));
    const GG = ((G.toString(16).length === 1) ? "0" + G.toString(16) : G.toString(16));
    const BB = ((B.toString(16).length === 1) ? "0" + B.toString(16) : B.toString(16));

    return "#" + RR + GG + BB;
}

// --- Interfaces ---

interface MockupProps {
    id?: string
    color?: string
    mediaUrl?: string
    mediaType?: 'image' | 'video'
    isMoving?: boolean
    animationType?: string
    isClay?: boolean
    logoUrl?: string
}

interface PhoneSpec {
    size: [number, number, number];    // [width, height, depth]
    cornerRadius: number;              // body corner radius
    screenCornerRadius: number;        // screen inner corner radius
    bezelWidth: number;                // gap between body edge and screen edge
    screenType: 'notch' | 'dynamic-island' | 'pill-island';
    notchWidth: number;
    notchHeight: number;
    notchRadius: number;
    notchYPosition: number;            // Y offset from screen top (as fraction of height)
    edgeStyle: 'rounded' | 'flat';     // rounded (X-11) vs flat (12-17)
    frameThickness: number;
    hasActionButton: boolean;
    hasCameraControl: boolean;
}

// --- Specs ---

const IPHONE_SPECS: Record<string, PhoneSpec> = {
    // iPhone X / XS
    'iphone-x': { size: [2.15, 4.35, 0.23], cornerRadius: 0.54, screenCornerRadius: 0.50, bezelWidth: 0.04, screenType: 'notch', notchWidth: 0.72, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },
    'iphone-xs': { size: [2.15, 4.35, 0.23], cornerRadius: 0.54, screenCornerRadius: 0.50, bezelWidth: 0.04, screenType: 'notch', notchWidth: 0.72, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },

    // iPhone XS Max
    'iphone-xs-max': { size: [2.35, 4.77, 0.23], cornerRadius: 0.58, screenCornerRadius: 0.54, bezelWidth: 0.04, screenType: 'notch', notchWidth: 0.78, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },

    // iPhone XR / 11
    'iphone-xr': { size: [2.29, 4.57, 0.25], cornerRadius: 0.56, screenCornerRadius: 0.50, bezelWidth: 0.06, screenType: 'notch', notchWidth: 0.75, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },
    'iphone-11': { size: [2.29, 4.57, 0.25], cornerRadius: 0.56, screenCornerRadius: 0.50, bezelWidth: 0.06, screenType: 'notch', notchWidth: 0.75, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },

    // iPhone 11 Pro
    'iphone-11-pro': { size: [2.16, 4.36, 0.25], cornerRadius: 0.54, screenCornerRadius: 0.50, bezelWidth: 0.04, screenType: 'notch', notchWidth: 0.72, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },
    'iphone-11-pro-max': { size: [2.36, 4.79, 0.25], cornerRadius: 0.58, screenCornerRadius: 0.54, bezelWidth: 0.04, screenType: 'notch', notchWidth: 0.78, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'rounded', frameThickness: 0.008, hasActionButton: false, hasCameraControl: false },

    // iPhone 12 Mini
    'iphone-12-mini': { size: [1.95, 3.98, 0.22], cornerRadius: 0.48, screenCornerRadius: 0.44, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.65, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 12 / 12 Pro
    'iphone-12': { size: [2.17, 4.45, 0.22], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.72, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-12-pro': { size: [2.17, 4.45, 0.22], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.72, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 12 Pro Max
    'iphone-12-pro-max': { size: [2.37, 4.87, 0.22], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.78, notchHeight: 0.12, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 13 Mini
    'iphone-13-mini': { size: [1.95, 3.98, 0.23], cornerRadius: 0.48, screenCornerRadius: 0.44, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.52, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 13 / 13 Pro
    'iphone-13': { size: [2.17, 4.45, 0.23], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.58, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-13-pro': { size: [2.17, 4.45, 0.23], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.58, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 13 Pro Max
    'iphone-13-pro-max': { size: [2.37, 4.87, 0.23], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.62, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 14 / 14 Plus
    'iphone-14': { size: [2.17, 4.45, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.58, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-14-plus': { size: [2.37, 4.87, 0.24], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.035, screenType: 'notch', notchWidth: 0.62, notchHeight: 0.11, notchRadius: 0.04, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 14 Pro
    'iphone-14-pro': { size: [2.17, 4.47, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.03, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 14 Pro Max
    'iphone-14-pro-max': { size: [2.35, 4.87, 0.24], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.03, screenType: 'dynamic-island', notchWidth: 0.41, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },

    // iPhone 15 Series
    'iphone-15': { size: [2.17, 4.47, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.03, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-15-plus': { size: [2.36, 4.88, 0.24], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.03, screenType: 'dynamic-island', notchWidth: 0.41, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-15-pro': { size: [2.14, 4.44, 0.25], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.025, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.007, hasActionButton: true, hasCameraControl: false },
    'iphone-15-pro-max': { size: [2.32, 4.85, 0.25], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.025, screenType: 'dynamic-island', notchWidth: 0.41, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.007, hasActionButton: true, hasCameraControl: false },

    // iPhone 16 Series
    'iphone-16': { size: [2.17, 4.47, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.03, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: true, hasCameraControl: true },
    'iphone-16-plus': { size: [2.36, 4.88, 0.24], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.03, screenType: 'dynamic-island', notchWidth: 0.41, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: true, hasCameraControl: true },
    'iphone-16e': { size: [2.17, 4.47, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-16-pro': { size: [2.17, 4.53, 0.25], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.02, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.12, notchRadius: 0.06, notchYPosition: 0.445, edgeStyle: 'flat', frameThickness: 0.007, hasActionButton: true, hasCameraControl: true },
    'iphone-16-ultra-pro-max': { size: [2.35, 4.94, 0.25], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.02, screenType: 'dynamic-island', notchWidth: 0.41, notchHeight: 0.12, notchRadius: 0.06, notchYPosition: 0.445, edgeStyle: 'flat', frameThickness: 0.007, hasActionButton: true, hasCameraControl: true },

    // iPhone 17 Series
    'iphone-17': { size: [2.17, 4.48, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.025, screenType: 'pill-island', notchWidth: 0.34, notchHeight: 0.10, notchRadius: 0.05, notchYPosition: 0.45, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: true, hasCameraControl: true },
    'iphone-17e': { size: [2.17, 4.47, 0.24], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.035, screenType: 'dynamic-island', notchWidth: 0.39, notchHeight: 0.125, notchRadius: 0.0625, notchYPosition: 0.44, edgeStyle: 'flat', frameThickness: 0.006, hasActionButton: false, hasCameraControl: false },
    'iphone-17-pro': { size: [2.17, 4.53, 0.25], cornerRadius: 0.40, screenCornerRadius: 0.36, bezelWidth: 0.018, screenType: 'pill-island', notchWidth: 0.32, notchHeight: 0.095, notchRadius: 0.047, notchYPosition: 0.45, edgeStyle: 'flat', frameThickness: 0.007, hasActionButton: true, hasCameraControl: true },
    'iphone-17-ultra-pro-max': { size: [2.35, 4.94, 0.25], cornerRadius: 0.44, screenCornerRadius: 0.40, bezelWidth: 0.018, screenType: 'pill-island', notchWidth: 0.34, notchHeight: 0.095, notchRadius: 0.047, notchYPosition: 0.45, edgeStyle: 'flat', frameThickness: 0.007, hasActionButton: true, hasCameraControl: true },
};

// --- Laptop Specs ---

interface LaptopSpec {
    baseWidth: number;
    baseDepth: number;
    baseThickness: number;
    lidWidth: number;
    lidHeight: number;
    lidThickness: number;
    bodyStyle: 'wedge' | 'flat';
    wedgeFrontThickness?: number;
    cornerRadius: number;
    screenWidth: number;
    screenHeight: number;
    bezelTop: number;
    bezelSide: number;
    bezelBottom: number;
    hasNotch: boolean;
    notchWidth: number;
    notchHeight: number;
    hingeAngle: number;
    hasMagSafe: boolean;
    trackpadWidth: number;
    trackpadHeight: number;
}

const LAPTOP_SPECS: Record<string, LaptopSpec> = {
    'macbook-air-m1-13': { baseWidth: 5.07, baseDepth: 3.54, baseThickness: 0.27, lidWidth: 5.07, lidHeight: 3.2, lidThickness: 0.08, bodyStyle: 'wedge', wedgeFrontThickness: 0.07, cornerRadius: 0.06, screenWidth: 4.7, screenHeight: 2.95, bezelTop: 0.15, bezelSide: 0.075, bezelBottom: 0.20, hasNotch: false, notchWidth: 0, notchHeight: 0, hingeAngle: -0.15, hasMagSafe: false, trackpadWidth: 2.2, trackpadHeight: 1.3 },
    'macbook-air-m2-13': { baseWidth: 5.07, baseDepth: 3.58, baseThickness: 0.19, lidWidth: 5.07, lidHeight: 3.2, lidThickness: 0.06, bodyStyle: 'flat', cornerRadius: 0.08, screenWidth: 4.82, screenHeight: 3.05, bezelTop: 0.06, bezelSide: 0.058, bezelBottom: 0.10, hasNotch: true, notchWidth: 0.35, notchHeight: 0.05, hingeAngle: -0.15, hasMagSafe: true, trackpadWidth: 2.4, trackpadHeight: 1.4 },
    'macbook-air-m3-15': { baseWidth: 5.67, baseDepth: 3.96, baseThickness: 0.19, lidWidth: 5.67, lidHeight: 3.6, lidThickness: 0.06, bodyStyle: 'flat', cornerRadius: 0.08, screenWidth: 5.42, screenHeight: 3.42, bezelTop: 0.055, bezelSide: 0.053, bezelBottom: 0.10, hasNotch: true, notchWidth: 0.35, notchHeight: 0.05, hingeAngle: -0.15, hasMagSafe: true, trackpadWidth: 2.8, trackpadHeight: 1.5 },
    'macbook-air-m4-13': { baseWidth: 5.07, baseDepth: 3.58, baseThickness: 0.19, lidWidth: 5.07, lidHeight: 3.2, lidThickness: 0.06, bodyStyle: 'flat', cornerRadius: 0.08, screenWidth: 4.82, screenHeight: 3.05, bezelTop: 0.06, bezelSide: 0.058, bezelBottom: 0.10, hasNotch: true, notchWidth: 0.35, notchHeight: 0.05, hingeAngle: -0.15, hasMagSafe: true, trackpadWidth: 2.4, trackpadHeight: 1.4 },
    'macbook-pro-14': { baseWidth: 5.21, baseDepth: 3.69, baseThickness: 0.26, lidWidth: 5.21, lidHeight: 3.35, lidThickness: 0.08, bodyStyle: 'flat', cornerRadius: 0.06, screenWidth: 4.96, screenHeight: 3.18, bezelTop: 0.058, bezelSide: 0.058, bezelBottom: 0.10, hasNotch: true, notchWidth: 0.38, notchHeight: 0.05, hingeAngle: -0.18, hasMagSafe: true, trackpadWidth: 2.6, trackpadHeight: 1.5 },
    'macbook-pro-16': { baseWidth: 5.93, baseDepth: 4.14, baseThickness: 0.28, lidWidth: 5.93, lidHeight: 3.75, lidThickness: 0.08, bodyStyle: 'flat', cornerRadius: 0.06, screenWidth: 5.68, screenHeight: 3.58, bezelTop: 0.058, bezelSide: 0.058, bezelBottom: 0.10, hasNotch: true, notchWidth: 0.40, notchHeight: 0.05, hingeAngle: -0.18, hasMagSafe: true, trackpadWidth: 3.0, trackpadHeight: 1.6 },
};

const DEFAULT_SPEC = IPHONE_SPECS['iphone-15-pro'];
const DEFAULT_LAPTOP_SPEC = LAPTOP_SPECS['macbook-pro-14'];

// --- Desktop Specs ---
interface DesktopSpec {
    type: 'all-in-one' | 'box' | 'tower' | 'monitor';
    displayWidth?: number;
    displayHeight?: number;
    displayThickness?: number;
    screenWidth?: number;
    screenHeight?: number;
    bezelColor?: 'white' | 'dark';
    bezelWidth?: number;
    chinHeight?: number;
    standType: 'L-foot' | 'arm' | 'none';
    standWidth?: number;
    standHeight?: number;
    standDepth?: number;
    boxWidth?: number;
    boxDepth?: number;
    boxHeight?: number;
    boxCornerRadius?: number;
    hasTopVent?: boolean;
    towerWidth?: number;
    towerHeight?: number;
    towerDepth?: number;
    hasGraterPattern?: boolean;
    hasHandles?: boolean;
}

const DESKTOP_SPECS: Record<string, DesktopSpec> = {
    'imac-24-m1': { type: 'all-in-one', displayWidth: 5.5, displayHeight: 3.8, displayThickness: 0.19, screenWidth: 5.1, screenHeight: 2.87, bezelColor: 'white', bezelWidth: 0.065, chinHeight: 0.58, standType: 'L-foot', standWidth: 1.5, standHeight: 2.8, standDepth: 1.6 },
    'imac-24-m4': { type: 'all-in-one', displayWidth: 5.5, displayHeight: 3.8, displayThickness: 0.19, screenWidth: 5.1, screenHeight: 2.87, bezelColor: 'white', bezelWidth: 0.065, chinHeight: 0.58, standType: 'L-foot', standWidth: 1.5, standHeight: 2.8, standDepth: 1.6 },
    'imac-27-5k': { type: 'all-in-one', displayWidth: 6.5, displayHeight: 4.5, displayThickness: 0.35, screenWidth: 6.1, screenHeight: 3.43, bezelColor: 'dark', bezelWidth: 0.08, chinHeight: 0.55, standType: 'L-foot', standWidth: 1.7, standHeight: 3.2, standDepth: 1.8 },
    'mac-mini-m4': { type: 'box', boxWidth: 2.12, boxDepth: 2.12, boxHeight: 0.83, boxCornerRadius: 0.15, hasTopVent: false, standType: 'none' },
    'mac-studio': { type: 'box', boxWidth: 3.28, boxDepth: 3.28, boxHeight: 1.58, boxCornerRadius: 0.2, hasTopVent: true, standType: 'none' },
    'mac-pro-tower': { type: 'tower', towerWidth: 3.63, towerHeight: 8.82, towerDepth: 7.5, hasGraterPattern: true, hasHandles: true, standType: 'none' },
    'mac-pro-rack': { type: 'box', boxWidth: 19.0 * 0.3, boxHeight: 8.7 * 0.3, boxDepth: 10.0 * 0.3, boxCornerRadius: 0.1, hasTopVent: true, standType: 'none' }, // Adjusted scale
    'pro-display-xdr': { type: 'monitor', displayWidth: 7.2, displayHeight: 4.12, displayThickness: 0.28, screenWidth: 6.9, screenHeight: 3.94, bezelColor: 'dark', bezelWidth: 0.08, chinHeight: 0, standType: 'arm', standWidth: 0.5, standHeight: 3.5, standDepth: 1.5 },
    'smart-tv-55': { type: 'monitor', displayWidth: 12.0, displayHeight: 7.0, displayThickness: 0.15, screenWidth: 11.8, screenHeight: 6.8, bezelColor: 'dark', bezelWidth: 0.1, chinHeight: 0, standType: 'none', standWidth: 0, standHeight: 0, standDepth: 0 },
    'dell-xps-desktop': { type: 'tower', towerWidth: 3.2, towerHeight: 6.5, towerDepth: 6.0, hasGraterPattern: false, hasHandles: false, standType: 'none' },
    'hp-envy-aio': { type: 'all-in-one', displayWidth: 8.0, displayHeight: 3.5, displayThickness: 0.25, screenWidth: 7.8, screenHeight: 3.3, bezelColor: 'dark', bezelWidth: 0.05, chinHeight: 0.3, standType: 'L-foot', standWidth: 2.0, standHeight: 2.5, standDepth: 1.5 },
    'surface-studio': { type: 'all-in-one', displayWidth: 6.2, displayHeight: 4.2, displayThickness: 0.10, screenWidth: 5.8, screenHeight: 3.8, bezelColor: 'dark', bezelWidth: 0.12, chinHeight: 0, standType: 'arm', standWidth: 1.5, standHeight: 0.5, standDepth: 1.5 },
    'gaming-pc-rgb': { type: 'tower', towerWidth: 3.8, towerHeight: 7.0, towerDepth: 7.0, hasGraterPattern: false, hasHandles: false, standType: 'none' },
};

// --- Browser Specs ---
interface BrowserSpec {
    width: number;
    height: number;
    depth: number;
    cornerRadius: number;
    headerHeight: number;
    trafficLights: boolean;
    addressBar: boolean;
    style: 'safari' | 'chrome' | 'arc' | 'firefox' | 'glass';
    theme: 'light' | 'dark';
    stacked?: boolean;
    stackCount?: number;
    mobileView?: boolean;
}

const BROWSER_SPECS: Record<string, BrowserSpec> = {
    'browser-safari-light': { width: 6.0, height: 4.0, depth: 0.04, cornerRadius: 0.1, headerHeight: 0.35, trafficLights: true, addressBar: true, style: 'safari', theme: 'light' },
    'browser-safari-dark': { width: 6.0, height: 4.0, depth: 0.04, cornerRadius: 0.1, headerHeight: 0.35, trafficLights: true, addressBar: true, style: 'safari', theme: 'dark' },
    'browser-chrome-glass': { width: 6.0, height: 4.0, depth: 0.04, cornerRadius: 0.1, headerHeight: 0.4, trafficLights: true, addressBar: true, style: 'glass', theme: 'light' },
    'browser-arc-style': { width: 6.0, height: 4.0, depth: 0.04, cornerRadius: 0.15, headerHeight: 0.0, trafficLights: true, addressBar: false, style: 'arc', theme: 'light' }, // Sidebar style logic to be handled
    'browser-firefox-floating': { width: 6.0, height: 4.0, depth: 0.04, cornerRadius: 0.12, headerHeight: 0.4, trafficLights: true, addressBar: true, style: 'firefox', theme: 'dark' },
    'browser-stacked-3': { width: 5.5, height: 3.8, depth: 0.04, cornerRadius: 0.1, headerHeight: 0.35, trafficLights: true, addressBar: true, style: 'safari', theme: 'light', stacked: true, stackCount: 3 },
    'browser-mobile-view': { width: 2.2, height: 4.2, depth: 0.04, cornerRadius: 0.1, headerHeight: 0.3, trafficLights: false, addressBar: true, style: 'safari', theme: 'light', mobileView: true },
    'code-window-dark': { width: 6.0, height: 4.0, depth: 0.04, cornerRadius: 0.05, headerHeight: 0.25, trafficLights: true, addressBar: false, style: 'chrome', theme: 'dark' },
};

// --- Tablet Specs ---
interface TabletSpec {
    size: [number, number, number];
    cornerRadius: number;
    screenWidth: number;
    screenHeight: number;
    bezelWidth: number;
    edgeStyle: 'flat';
    hasFaceID: boolean;
    hasTouchIDButton: boolean;
    cameraEdge: 'portrait-top' | 'landscape-top';
    defaultOrientation: 'portrait' | 'landscape';
}

const TABLET_SPECS: Record<string, TabletSpec> = {
    'ipad-pro-13-m4': { size: [4.69, 3.59, 0.085], cornerRadius: 0.25, screenWidth: 4.52, screenHeight: 3.42, bezelWidth: 0.08, edgeStyle: 'flat', hasFaceID: true, hasTouchIDButton: false, cameraEdge: 'landscape-top', defaultOrientation: 'landscape' },
    'ipad-pro-11-m4': { size: [4.16, 2.96, 0.085], cornerRadius: 0.22, screenWidth: 4.0, screenHeight: 2.78, bezelWidth: 0.08, edgeStyle: 'flat', hasFaceID: true, hasTouchIDButton: false, cameraEdge: 'landscape-top', defaultOrientation: 'landscape' },
    'ipad-air-13-m3': { size: [4.68, 3.58, 0.10], cornerRadius: 0.25, screenWidth: 4.49, screenHeight: 3.38, bezelWidth: 0.09, edgeStyle: 'flat', hasFaceID: false, hasTouchIDButton: true, cameraEdge: 'landscape-top', defaultOrientation: 'landscape' },
    'ipad-air-11-m3': { size: [4.13, 2.98, 0.10], cornerRadius: 0.22, screenWidth: 3.93, screenHeight: 2.73, bezelWidth: 0.09, edgeStyle: 'flat', hasFaceID: false, hasTouchIDButton: true, cameraEdge: 'landscape-top', defaultOrientation: 'landscape' },
    'ipad-10th-gen': { size: [4.14, 2.99, 0.12], cornerRadius: 0.22, screenWidth: 3.90, screenHeight: 2.72, bezelWidth: 0.10, edgeStyle: 'flat', hasFaceID: false, hasTouchIDButton: true, cameraEdge: 'landscape-top', defaultOrientation: 'landscape' },
    'ipad-mini-7': { size: [3.26, 2.25, 0.105], cornerRadius: 0.20, screenWidth: 3.05, screenHeight: 2.0, bezelWidth: 0.09, edgeStyle: 'flat', hasFaceID: false, hasTouchIDButton: true, cameraEdge: 'portrait-top', defaultOrientation: 'portrait' },
};

// --- Watch Specs ---
interface WatchSpec {
    caseWidth: number;
    caseHeight: number;
    caseDepth: number;
    cornerRadius: number;
    screenWidth: number;
    screenHeight: number;
    screenCornerRadius: number;
    bezelWidth: number;
    hasRaisedRim: boolean;
    hasActionButton: boolean;
    displayCurve: 'flat' | 'curved-edges';
    crownSide: 'right';
    caseMaterial: 'aluminum' | 'titanium';
}

const WATCH_SPECS: Record<string, WatchSpec> = {
    'apple-watch-ultra-2': { caseWidth: 1.32, caseHeight: 1.47, caseDepth: 0.43, cornerRadius: 0.20, screenWidth: 1.08, screenHeight: 1.22, screenCornerRadius: 0.15, bezelWidth: 0.06, hasRaisedRim: true, hasActionButton: true, displayCurve: 'flat', crownSide: 'right', caseMaterial: 'titanium' },
    'apple-watch-series-10-46': { caseWidth: 1.17, caseHeight: 1.38, caseDepth: 0.29, cornerRadius: 0.25, screenWidth: 1.02, screenHeight: 1.22, screenCornerRadius: 0.20, bezelWidth: 0.04, hasRaisedRim: false, hasActionButton: false, displayCurve: 'curved-edges', crownSide: 'right', caseMaterial: 'aluminum' },
    'apple-watch-series-10-42': { caseWidth: 1.08, caseHeight: 1.26, caseDepth: 0.29, cornerRadius: 0.22, screenWidth: 0.93, screenHeight: 1.10, screenCornerRadius: 0.18, bezelWidth: 0.04, hasRaisedRim: false, hasActionButton: false, displayCurve: 'curved-edges', crownSide: 'right', caseMaterial: 'aluminum' },
    'apple-watch-se-3': { caseWidth: 1.13, caseHeight: 1.32, caseDepth: 0.32, cornerRadius: 0.22, screenWidth: 0.95, screenHeight: 1.12, screenCornerRadius: 0.18, bezelWidth: 0.06, hasRaisedRim: false, hasActionButton: false, displayCurve: 'flat', crownSide: 'right', caseMaterial: 'aluminum' },
};

// --- Billboard Specs ---
interface BillboardSpec {
    type: 'highway' | 'street-poster' | 'digital-led' | 'pylon-totem';
    displayWidth: number;
    displayHeight: number;
    frameThickness: number;
    frameColor: string;
    supportType: 'two-poles' | 'single-pole' | 'base-mount';
    poleHeight: number;
    poleRadius: number;
    isBacklit: boolean;
    hasGround: boolean;
    emissiveIntensity: number;
}

const BILLBOARD_SPECS: Record<string, BillboardSpec> = {
    'highway-billboard': { type: 'highway', displayWidth: 14, displayHeight: 5, frameThickness: 0.15, frameColor: '#555', supportType: 'two-poles', poleHeight: 8, poleRadius: 0.2, isBacklit: false, hasGround: true, emissiveIntensity: 0.3 },
    'street-poster': { type: 'street-poster', displayWidth: 2, displayHeight: 3, frameThickness: 0.06, frameColor: '#333', supportType: 'single-pole', poleHeight: 2.5, poleRadius: 0.06, isBacklit: true, hasGround: true, emissiveIntensity: 0.5 },
    'digital-led-billboard': { type: 'digital-led', displayWidth: 12, displayHeight: 4, frameThickness: 0.25, frameColor: '#444', supportType: 'two-poles', poleHeight: 7, poleRadius: 0.2, isBacklit: false, hasGround: true, emissiveIntensity: 0.8 },
    'pylon-totem': { type: 'pylon-totem', displayWidth: 2.5, displayHeight: 5.8, frameThickness: 0.12, frameColor: '#333', supportType: 'base-mount', poleHeight: 0.5, poleRadius: 0.4, isBacklit: true, hasGround: true, emissiveIntensity: 0.5 },
};

// --- Signage Specs ---
interface SignageSpec {
    type: 'shop-front' | 'shop-window' | 'a-frame' | 'hanging-blade';
    displayWidth: number;
    displayHeight: number;
    depth: number;
    frameColor: string;
    mountType: 'wall-top' | 'window' | 'ground' | 'wall-side';
    isLightbox: boolean;
    hasWall: boolean;
    hasGround: boolean;
}

const SIGNAGE_SPECS: Record<string, SignageSpec> = {
    'shop-front-signage': { type: 'shop-front', displayWidth: 5, displayHeight: 1.3, depth: 0.25, frameColor: '#1a1a1a', mountType: 'wall-top', isLightbox: true, hasWall: true, hasGround: true },
    'shop-window-display': { type: 'shop-window', displayWidth: 4.5, displayHeight: 2.5, depth: 0.12, frameColor: '#2a2a2a', mountType: 'window', isLightbox: false, hasWall: false, hasGround: true },
    'a-frame-sign': { type: 'a-frame', displayWidth: 1.0, displayHeight: 1.5, depth: 0.04, frameColor: '#3d3028', mountType: 'ground', isLightbox: false, hasWall: false, hasGround: true },
    'hanging-blade-sign': { type: 'hanging-blade', displayWidth: 1.0, displayHeight: 0.8, depth: 0.06, frameColor: '#1a1a1a', mountType: 'wall-side', isLightbox: false, hasWall: true, hasGround: false },
};

export const MOCKUP_TYPES = [
    'phone', 'laptop', 'desktop', 'tablet', 'watch', 'billboard', 'signage', 'browser'
] as const;



// --- Helper Functions ---

const roundedRect = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
}

const createNotchShape = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    // Continuous curvature notch (Apple-style squircle logic approximation)
    s.moveTo(-w / 2, h / 2);
    // Left corner
    s.lineTo(-w / 2, -h / 2 + r * 1.5);
    s.bezierCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2, -w / 2 + r * 1.5, -h / 2);
    // Right corner
    s.lineTo(w / 2 - r * 1.5, -h / 2);
    s.bezierCurveTo(w / 2 - r, -h / 2, w / 2, -h / 2, w / 2, -h / 2 + r * 1.5);

    s.lineTo(w / 2, h / 2);
    s.closePath();
    return s;
}

const createDynamicIslandShape = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    // Use slightly larger radii for smoother pill shape
    s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
    s.absarc(-w / 2 + r, 0, r, Math.PI / 2, -Math.PI / 2, false);
    return s;
}

const createPillIslandShape = (w: number, h: number, r: number) => {
    return createDynamicIslandShape(w, h, r);
}

const FitToScreen = (tex: THREE.Texture, screenAspect: number) => {
    const image = tex.image as any;
    if (!image) return;

    const imgWidth = image.videoWidth || image.width;
    const imgHeight = image.videoHeight || image.height;

    if (!imgWidth || !imgHeight) return;

    const imageAspect = imgWidth / imgHeight;

    // Reset defaults
    tex.matrixAutoUpdate = false;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 16;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;

    if (imageAspect > screenAspect) {
        const visibleWidth = screenAspect / imageAspect;
        tex.repeat.set(visibleWidth, 1);
        tex.offset.set((1 - visibleWidth) / 2, 0);
    } else {
        const visibleHeight = imageAspect / screenAspect;
        tex.repeat.set(1, visibleHeight);
        tex.offset.set(0, (1 - visibleHeight) / 2);
    }

    tex.needsUpdate = true;
}

const ImageScreen: React.FC<{ url: string; aspectRatio: number }> = ({ url, aspectRatio }) => {
    const tex = useTexture(url);

    useEffect(() => {
        if (tex) {
            tex.colorSpace = THREE.SRGBColorSpace;
            FitToScreen(tex, aspectRatio);
        }
    }, [tex, aspectRatio, url]);

    return (
        <meshPhysicalMaterial
            map={tex}
            emissiveMap={tex}
            emissive="#ffffff"
            emissiveIntensity={0.6}
            roughness={0.2}
            metalness={0.0}
            clearcoat={1.0}
            clearcoatRoughness={0.1}
            envMapIntensity={0.3}
            toneMapped={false}
        />
    );
};

const VideoScreen: React.FC<{ url: string; aspectRatio: number }> = ({ url, aspectRatio }) => {
    const tex = useVideoTexture(url, {
        unsuspend: 'canplay',
        muted: true,
        loop: true,
        start: true,
        playsInline: true,
    });

    useEffect(() => {
        if (tex) {
            tex.colorSpace = THREE.SRGBColorSpace;
            const video = tex.image as HTMLVideoElement;
            const onLoaded = () => FitToScreen(tex, aspectRatio);

            if (video.readyState >= 2) onLoaded();
            else video.addEventListener('loadeddata', onLoaded);

            return () => video.removeEventListener('loadeddata', onLoaded);
        }
    }, [tex, aspectRatio, url]);

    return (
        <meshPhysicalMaterial
            map={tex}
            emissiveMap={tex}
            emissive="#ffffff"
            emissiveIntensity={0.6}
            roughness={0.2}
            metalness={0.0}
            clearcoat={1.0}
            clearcoatRoughness={0.1}
            envMapIntensity={0.3}
            toneMapped={false}
        />
    );
};

const ScreenMaterial: React.FC<{
    url: string;
    type: 'image' | 'video';
    aspectRatio: number;
}> = ({ url, type, aspectRatio }) => {
    return type === 'video' ?
        <VideoScreen key={url} url={url} aspectRatio={aspectRatio} /> :
        <ImageScreen key={url} url={url} aspectRatio={aspectRatio} />;
};

const LogoPlane = ({ url, position, rotation, size }: { url: string; position: any; rotation: any; size: any }) => {
    const tex = useTexture(url);
    return (
        <mesh position={position} rotation={rotation}>
            <planeGeometry args={size} />
            <meshStandardMaterial map={tex} transparent alphaTest={0.5} />
        </mesh>
    );
};

const HardwareDetails: React.FC<{ spec: PhoneSpec; w: number; h: number; color: string; isClay?: boolean }> = ({ spec, w, h, color, isClay }) => {
    const matColor = color;
    // Add offset to make details distinct
    const metalness = isClay ? 0 : 0.8;
    const roughness = isClay ? 0.8 : 0.4;

    return (
        <group>
            {/* Right Side */}
            {/* Power Button */}
            <mesh position={[w / 2 + spec.frameThickness / 2, h * 0.15, 0]}>
                <boxGeometry args={[spec.frameThickness * 1.5, 0.28, 0.06]} />
                <meshStandardMaterial color={matColor} metalness={metalness + 0.1} roughness={roughness - 0.1} />
            </mesh>

            {/* Camera Control (iPhone 16+) */}
            {spec.hasCameraControl && (
                <mesh position={[w / 2 + spec.frameThickness / 2, h * -0.15, 0]}>
                    <boxGeometry args={[spec.frameThickness * 1.5, 0.12, 0.06]} />
                    <meshStandardMaterial color={matColor} metalness={metalness} roughness={0.6} />
                </mesh>
            )}

            {/* Left Side */}
            {/* Volume Up */}
            <mesh position={[-w / 2 - spec.frameThickness / 2, h * 0.18, 0]}>
                <boxGeometry args={[spec.frameThickness * 1.5, 0.18, 0.06]} />
                <meshStandardMaterial color={matColor} metalness={metalness + 0.1} roughness={roughness - 0.1} />
            </mesh>
            {/* Volume Down */}
            <mesh position={[-w / 2 - spec.frameThickness / 2, h * 0.08, 0]}>
                <boxGeometry args={[spec.frameThickness * 1.5, 0.18, 0.06]} />
                <meshStandardMaterial color={matColor} metalness={metalness + 0.1} roughness={roughness - 0.1} />
            </mesh>

            {/* Mute/Action */}
            {spec.hasActionButton ? (
                <mesh position={[-w / 2 - spec.frameThickness / 2, h * 0.28, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.035, 0.035, spec.frameThickness * 1.5, 16]} />
                    <meshStandardMaterial color={matColor} metalness={metalness + 0.1} roughness={roughness - 0.1} />
                </mesh>
            ) : (
                <mesh position={[-w / 2 - spec.frameThickness / 2, h * 0.28, 0]}>
                    <boxGeometry args={[spec.frameThickness * 1.5, 0.10, 0.04]} />
                    <meshStandardMaterial color={matColor} metalness={metalness + 0.1} roughness={roughness - 0.1} />
                </mesh>
            )}

            {/* Bottom Port */}
            <mesh position={[0, -h / 2 - 0.003, 0]}>
                <boxGeometry args={[0.16, 0.04, 0.05]} />
                <meshStandardMaterial color="#222" />
            </mesh>
        </group>
    );
};

const PhoneContent: React.FC<MockupProps> = ({ id = 'iphone-15-pro', color = '#1a1a1a', mediaUrl, mediaType = 'image', isMoving, animationType, isClay, logoUrl }) => {
    const group = useRef<THREE.Group>(null);

    const spec = useMemo(() => {
        return IPHONE_SPECS[id as string] || DEFAULT_SPEC;
    }, [id]);

    useMockupAnimation(group, isMoving || false, animationType || 'float');

    const [w, h, d] = spec.size;

    // Memoize the geometry args to prevent recreation on every render
    const screenGeometryArgs = useMemo(() => {
        return [roundedRect(w - spec.bezelWidth * 2, h - spec.bezelWidth * 2, spec.screenCornerRadius)] as const;
    }, [w, h, spec.bezelWidth, spec.screenCornerRadius]);

    // Flat edge extrusion args
    const bodyGeometryArgs = useMemo(() => {
        if (spec.edgeStyle === 'flat') {
            const shape = roundedRect(w, h, spec.cornerRadius);
            const extrusionSettings = {
                depth: d,
                bevelEnabled: true,
                bevelThickness: 0.005,
                bevelSize: 0.005,
                bevelSegments: 3,
                curveSegments: 32
            };
            return [shape, extrusionSettings] as const;
        }
        return null;
    }, [spec, w, h, d]);

    // UV Normalization for ShapeGeometry
    const screenMesh = useRef<THREE.Mesh>(null);
    React.useLayoutEffect(() => {
        if (screenMesh.current && screenMesh.current.geometry) {
            const geo = screenMesh.current.geometry;
            const pos = geo.attributes.position;
            const uv = geo.attributes.uv;

            const screenW = w - spec.bezelWidth * 2;
            const screenH = h - spec.bezelWidth * 2;

            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const y = pos.getY(i);
                // Simple linear mapping: (value - min) / (max - min)
                const u = (x + screenW / 2) / screenW;
                const v = (y + screenH / 2) / screenH;
                uv.setXY(i, u, v);
            }
            uv.needsUpdate = true;
        }
    }, [screenGeometryArgs, w, h, spec.bezelWidth]);

    // Determine Frame Material
    const frameMaterial = useMemo(() => {
        if (isClay) {
            return <meshStandardMaterial color={color} metalness={0} roughness={0.8} />;
        }
        // Titanium (15 Pro, 16 Pro, 17 Pro)
        const isTitanium = id.includes('pro') && (id.includes('15') || id.includes('16') || id.includes('17'));
        // Stainless (X -> 14 Pro)
        const isStainless = (id.includes('pro') || id.includes('x')) && !isTitanium;

        if (isTitanium) {
            return <meshStandardMaterial color={color} metalness={0.85} roughness={0.25} />;
        }
        if (isStainless) {
            return <meshStandardMaterial color={color} metalness={0.95} roughness={0.05} envMapIntensity={1.2} />;
        }
        // Aluminum (Standard models)
        return <meshStandardMaterial color={color} metalness={0.7} roughness={0.35} />;
    }, [isClay, color, id]);

    return (
        <group ref={group}>
            {/* Body */}
            {spec.edgeStyle === 'flat' && bodyGeometryArgs ? (
                <mesh position={[0, 0, -d / 2]}>
                    <extrudeGeometry args={bodyGeometryArgs} />
                    {frameMaterial}
                </mesh>
            ) : (
                <RoundedBox args={spec.size} radius={spec.cornerRadius} smoothness={32}>
                    {frameMaterial}
                </RoundedBox>
            )}

            {/* Hardware Buttons */}
            <HardwareDetails spec={spec} w={w} h={h} color={color} isClay={isClay} />

            {/* Screen - Increased Z offset to prevent z-fighting with body */}
            <mesh ref={screenMesh} position={[0, 0, d / 2 + 0.015]} castShadow={false} receiveShadow={false}>
                <shapeGeometry args={screenGeometryArgs} />
                {mediaUrl ? <ScreenMaterial url={mediaUrl} type={mediaType} aspectRatio={(w - spec.bezelWidth * 2) / (h - spec.bezelWidth * 2)} /> : <meshStandardMaterial color="#ffffff" />}
            </mesh>

            {/* Glass Overlay - Increased Z offset from screen */}
            <mesh position={[0, 0, d / 2 + 0.016]} castShadow={false} receiveShadow={false}>
                <shapeGeometry args={screenGeometryArgs} />
                <meshPhysicalMaterial
                    transparent
                    opacity={0.1}
                    roughness={0.05}
                    metalness={0.1}
                    clearcoat={1.0}
                    clearcoatRoughness={0.05}
                    envMapIntensity={1.0}
                    color="#ffffff"
                    depthWrite={false} // Crucial: prevents z-fighting with screen
                    polygonOffset={true}
                    polygonOffsetFactor={-1} // Bias towards camera
                />
            </mesh>

            {/* Cutouts: Notch or Dynamic Island - Rendered on top of display */}
            {spec.screenType === 'notch' && (
                <mesh position={[0, h * spec.notchYPosition, d / 2 + 0.016]} castShadow={false} receiveShadow={false}>
                    <shapeGeometry args={[createNotchShape(spec.notchWidth, spec.notchHeight, spec.notchRadius)]} />
                    <meshStandardMaterial color={isClay ? "#fff" : "#111"} metalness={0.4} roughness={0.3} />
                    {/* Speaker Grille in Notch */}
                    {!isClay && (
                        <mesh position={[0, spec.notchHeight * 0.2, 0.001]} castShadow={false} receiveShadow={false}>
                            <planeGeometry args={[spec.notchWidth * 0.35, 0.008]} />
                            <meshBasicMaterial color="#222" />
                        </mesh>
                    )}
                </mesh>
            )}

            {(spec.screenType === 'dynamic-island' || spec.screenType === 'pill-island') && (
                <group position={[0, h * spec.notchYPosition, d / 2 + 0.016]}>
                    <mesh castShadow={false} receiveShadow={false}>
                        <shapeGeometry args={[
                            spec.screenType === 'pill-island'
                                ? createPillIslandShape(spec.notchWidth, spec.notchHeight, spec.notchHeight / 2)
                                : createDynamicIslandShape(spec.notchWidth, spec.notchHeight, spec.notchHeight / 2)
                        ]} />
                        <meshStandardMaterial color="#000" metalness={0.1} roughness={0.5} />
                    </mesh>
                    {/* Front Camera Lens Reflection */}
                    {!isClay && (
                        <mesh position={[spec.notchWidth * 0.25, 0, 0.001]} castShadow={false} receiveShadow={false}>
                            <circleGeometry args={[0.02, 16]} />
                            <meshStandardMaterial color="#222" metalness={0.9} roughness={0.1} />
                        </mesh>
                    )}
                </group>
            )}

            {/* Home Indicator (Only visible if not clay and has media) */}
            {!isClay && mediaUrl && (
                <mesh position={[0, -h * 0.42, d / 2 + 0.017]}>
                    <shapeGeometry args={[roundedRect(w * 0.25, 0.015, 0.0075)]} />
                    <meshBasicMaterial color="#fff" transparent opacity={0.4} />
                </mesh>
            )}

            {/* Rear Logo (approximate placement) */}
            {logoUrl && <LogoPlane url={logoUrl} position={[0, 0, -d / 2 - 0.01]} rotation={[0, Math.PI, 0]} size={[0.5, 0.5]} />}
        </group>
    );
};

export const PhoneMockup: React.FC<MockupProps> = (props) => (
    <Suspense fallback={null}>
        <PhoneContent {...props} />
    </Suspense>
)

const LaptopContent: React.FC<MockupProps> = ({ id = 'macbook-pro-14', color = '#C0C0C0', mediaUrl, mediaType = 'image', isMoving, animationType, isClay, logoUrl }) => {
    const group = useRef<THREE.Group>(null);

    const spec = useMemo(() => {
        return LAPTOP_SPECS[id as string] || DEFAULT_LAPTOP_SPEC;
    }, [id]);

    useMockupAnimation(group, isMoving || false, animationType || 'float', [0, -0.5, 0]);

    const bodyMaterial = useMemo(() => {
        if (isClay) return <meshStandardMaterial color={color} metalness={0} roughness={0.8} />;
        return <meshStandardMaterial color={color} metalness={0.9} roughness={0.2} />;
    }, [isClay, color]);

    const keyboardMaterial = useMemo(() => {
        if (isClay) return <meshStandardMaterial color={color} metalness={0} roughness={0.8} />;
        return <meshStandardMaterial color="#000000" metalness={0.5} roughness={0.8} />;
    }, [isClay, color]);

    return (
        <group ref={group} position={[0, -0.5, 0]}>
            {/* Base (Keyboard Deck) */}
            <mesh position={[0, 0, 0]}>
                <boxGeometry args={[spec.baseWidth, spec.baseThickness, spec.baseDepth]} />
                {bodyMaterial}
            </mesh>

            {/* Keyboard Area - Simplified Key Rows */}
            {!isClay && (
                <group position={[0, spec.baseThickness / 2 + 0.002, -0.2]}>
                    {/* We can procedurally generate 6 rows of keys */}
                    {Array.from({ length: 6 }).map((_, i) => (
                        <mesh key={i} position={[0, 0, (i - 2.5) * (spec.baseDepth * 0.07)]}>
                            <boxGeometry args={[spec.baseWidth * 0.85, 0.005, spec.baseDepth * 0.05]} />
                            {keyboardMaterial}
                        </mesh>
                    ))}
                </group>
            )}

            {/* Trackpad Removed */}

            {/* Lid Group (Hinged) */}
            <group position={[0, spec.baseThickness / 2, -spec.baseDepth / 2]} rotation={[spec.hingeAngle, 0, 0]}>
                {/* Lid Body */}
                <group position={[0, spec.lidHeight / 2, 0]}>
                    <mesh position={[0, 0, -spec.lidThickness / 2]}>
                        <boxGeometry args={[spec.lidWidth, spec.lidHeight, spec.lidThickness]} />
                        {bodyMaterial}
                    </mesh>

                    {/* Logo on Back */}
                    {logoUrl && <LogoPlane url={logoUrl} position={[0, 0, -spec.lidThickness - 0.01]} rotation={[0, Math.PI, 0]} size={[0.5, 0.5]} />}

                    {/* Screen / Bezel Area (Front Face) */}
                    {/* Screen (Black Background / Bezel) */}
                    <mesh position={[0, 0, 0.001]}>
                        <planeGeometry args={[spec.lidWidth, spec.lidHeight]} />
                        <meshStandardMaterial color={isClay ? color : "#000"} roughness={0.2} />
                    </mesh>

                    {/* Active Display Area */}
                    <mesh position={[0, spec.bezelBottom / 2 - spec.bezelTop / 2, 0.002]}>
                        <planeGeometry args={[spec.screenWidth, spec.screenHeight]} />
                        {mediaUrl ? (
                            <ScreenMaterial url={mediaUrl} type={mediaType} aspectRatio={spec.screenWidth / spec.screenHeight} />
                        ) : (
                            <meshStandardMaterial color="#ffffff" />
                        )}
                    </mesh>

                    {/* Notch (if applicable) */}
                    {spec.hasNotch && !isClay && (
                        <mesh position={[0, spec.lidHeight / 2 - spec.notchHeight / 2, 0.003]}>
                            <planeGeometry args={[spec.notchWidth, spec.notchHeight]} />
                            <meshStandardMaterial color="#000" />
                        </mesh>
                    )}
                </group>
            </group>
        </group>
    );
};

export const LaptopMockup: React.FC<MockupProps> = (props) => (
    <Suspense fallback={null}>
        <LaptopContent {...props} />
    </Suspense>
)

// --- Placeholder Components for Other Device Types ---
const DEFAULT_DESKTOP_SPEC = DESKTOP_SPECS['imac-24-m1'];

const DEFAULT_BROWSER_SPEC = BROWSER_SPECS['browser-safari-light'];

const SingleBrowserWindow = ({ spec, mediaUrl, mediaType, isClay, color }: { spec: BrowserSpec, mediaUrl?: string, mediaType?: 'image' | 'video', isClay?: boolean, color: string }) => {

    // Materials
    const opacity = useMemo(() => isClay ? 1 : (spec.style === 'glass' || spec.style === 'arc' ? 0.85 : 1), [isClay, spec.style]);
    const baseColor = useMemo(() => {
        if (isClay) return color;
        return spec.theme === 'dark' ? '#1e1e1e' : '#f5f5f7';
    }, [isClay, color, spec.theme]);

    const bgMaterial = useMemo(() => {
        if (isClay) return <meshStandardMaterial color={color} metalness={0} roughness={0.8} />;
        return <meshPhysicalMaterial
            color={baseColor}
            metalness={0.1}
            roughness={0.2}
            transmission={spec.style === 'glass' ? 0.6 : 0}
            thickness={2}
            transparent={spec.style === 'glass'}
            opacity={opacity}
        />;
    }, [isClay, color, spec.style, spec.theme, baseColor, opacity]);

    const headerMaterial = useMemo(() => {
        if (isClay) return <meshStandardMaterial color={color} metalness={0} roughness={0.8} />;
        // Slightly different tone for header
        const headerColor = spec.theme === 'dark' ? '#2d2d2d' : '#e8e8e8';
        return <meshStandardMaterial color={headerColor} roughness={0.2} />;
    }, [isClay, color, spec.theme]);

    const addressBarMaterial = useMemo(() => {
        if (isClay) return <meshStandardMaterial color={shadeColor(color, -20)} roughness={1} />;
        return <meshBasicMaterial color={spec.theme === 'dark' ? '#000000' : '#ffffff'} transparent opacity={0.15} />;
    }, [isClay, color, spec.theme]);


    // Content Area Dimensions
    // content takes up the full width (minus potentially borders if we want a bezel)
    // and height minus header.
    const contentWidth = spec.width;
    const contentHeight = spec.height - spec.headerHeight;
    const contentY = -spec.headerHeight / 2;
    // CRITICAL FIX: Z-position must be > spec.depth / 2 to be visible
    const surfaceZ = spec.depth / 2 + 0.002;

    return (
        <group>
            {/* 1. Main Window Body (Frame) */}
            <RoundedBox args={[spec.width, spec.height, spec.depth]} radius={spec.cornerRadius} smoothness={8}>
                {bgMaterial}
            </RoundedBox>

            {/* 2. Header Bar Area */}
            {spec.headerHeight > 0 && (
                <group position={[0, spec.height / 2 - spec.headerHeight / 2, surfaceZ]}>

                    {/* Header Strip (optional, if we want distinct header color overlay) */}
                    {!isClay && spec.style !== 'glass' && (
                        <mesh position={[0, 0, -0.001]}> {/* Just behind surface elements */}
                            <planeGeometry args={[spec.width - 0.02, spec.headerHeight - 0.02]} />
                            {headerMaterial}
                        </mesh>
                    )}

                    {/* Traffic Lights (Window Controls) */}
                    {spec.trafficLights && !isClay && (
                        <group position={[-spec.width / 2 + 0.4, 0, 0.001]}>
                            <mesh position={[0, 0, 0]}>
                                <circleGeometry args={[0.08, 32]} />
                                <meshBasicMaterial color="#ff5f57" />
                            </mesh>
                            <mesh position={[0.25, 0, 0]}>
                                <circleGeometry args={[0.08, 32]} />
                                <meshBasicMaterial color="#febc2e" />
                            </mesh>
                            <mesh position={[0.5, 0, 0]}>
                                <circleGeometry args={[0.08, 32]} />
                                <meshBasicMaterial color="#28c840" />
                            </mesh>
                        </group>
                    )}

                    {/* Address Bar Pill */}
                    {spec.addressBar && !isClay && (
                        <group position={[spec.trafficLights ? 0.5 : 0, 0, 0.001]}>
                            <mesh>
                                {/* Capsule shape for address bar */}
                                <planeGeometry args={[spec.width * 0.4, spec.headerHeight * 0.55]} />
                                {addressBarMaterial}
                                {/* Add rounded corners mask if possible, or just use a small box */}
                            </mesh>
                            {/* Simple fake text lines */}
                            <mesh position={[-spec.width * 0.1, 0, 0.001]}>
                                <planeGeometry args={[spec.width * 0.15, 0.04]} />
                                <meshBasicMaterial color={spec.theme === 'dark' ? '#555' : '#aaa'} />
                            </mesh>
                        </group>
                    )}
                </group>
            )}

            {/* 3. Browse Content Area (The Screenshot) */}
            <mesh position={[0, contentY, surfaceZ]}>
                <planeGeometry args={[contentWidth - 0.05, contentHeight - 0.05]} /> {/* Slight margin */}
                {mediaUrl ? (
                    <ScreenMaterial url={mediaUrl} type={mediaType || 'image'} aspectRatio={(contentWidth) / (contentHeight)} />
                ) : (
                    <meshStandardMaterial color={spec.theme === 'dark' ? '#1a1a1a' : '#ffffff'} />
                )}
            </mesh>

            {/* 4. Separator Line */}
            {!isClay && spec.headerHeight > 0 && (
                <mesh position={[0, spec.height / 2 - spec.headerHeight, surfaceZ + 0.001]}>
                    <planeGeometry args={[spec.width, 0.01]} />
                    <meshBasicMaterial color="#000" opacity={0.1} transparent />
                </mesh>
            )}

        </group>
    );
};


const BrowserContent: React.FC<MockupProps> = ({ id = 'browser-safari-light', color = '#f5f5f7', mediaUrl, mediaType = 'image', isMoving, animationType, isClay, logoUrl }) => {
    const group = useRef<THREE.Group>(null);

    const spec = useMemo(() => {
        return BROWSER_SPECS[id as string] || DEFAULT_BROWSER_SPEC;
    }, [id]);

    useMockupAnimation(group, isMoving || false, animationType || 'float');

    return (
        <group ref={group}>
            {spec.stacked ? (
                <>
                    <group position={[0, 0, -0.2]} scale={0.95}>
                        <SingleBrowserWindow spec={spec} mediaUrl={mediaUrl} mediaType={mediaType} isClay={isClay} color={color} />
                    </group>
                    <group position={[0, -0.2, -0.4]} scale={0.9}>
                        <SingleBrowserWindow spec={spec} mediaUrl={mediaUrl} mediaType={mediaType} isClay={isClay} color={color} />
                    </group>
                    <group position={[0, 0.2, 0]}>
                        <SingleBrowserWindow spec={spec} mediaUrl={mediaUrl} mediaType={mediaType} isClay={isClay} color={color} />
                    </group>
                </>
            ) : (
                <SingleBrowserWindow spec={spec} mediaUrl={mediaUrl} mediaType={mediaType} isClay={isClay} color={color} />
            )}
        </group>
    );
};

export const BrowserMockup: React.FC<MockupProps> = (props) => (
    <Suspense fallback={null}>
        <BrowserContent {...props} />
    </Suspense>
)



const DesktopContent: React.FC<MockupProps> = ({ id = 'imac-24-m1', color = '#e3e4e6', mediaUrl, mediaType = 'image', isMoving, animationType, isClay, logoUrl }) => {
    const group = useRef<THREE.Group>(null);

    const spec = useMemo(() => {
        return DESKTOP_SPECS[id as string] || DEFAULT_DESKTOP_SPEC;
    }, [id]);

    useMockupAnimation(group, isMoving || false, animationType || 'float');

    const bodyMaterial = useMemo(() => {
        if (isClay) return <meshStandardMaterial color={color} metalness={0} roughness={0.8} />;
        if (id === 'gaming-pc-rgb') return <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />;
        return <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />;
    }, [isClay, color, id]);

    const bezelMaterial = useMemo(() => {
        if (isClay) return bodyMaterial;
        return <meshStandardMaterial color={spec.bezelColor === 'white' ? '#f2f2f2' : '#111'} metalness={0.1} roughness={0.5} />;
    }, [isClay, spec.bezelColor, bodyMaterial]);

    return (
        <group ref={group}>
            {/* All-in-One / Monitor Type */}
            {(spec.type === 'all-in-one' || spec.type === 'monitor') && (
                <group position={[0, spec.type === 'monitor' && spec.standType === 'arm' ? 2 : 1.5, 0]}>
                    {/* Screen Body */}
                    <mesh position={[0, 0, -spec.displayThickness! / 2]}>
                        <boxGeometry args={[spec.displayWidth, spec.displayHeight, spec.displayThickness]} />
                        {bodyMaterial}
                    </mesh>

                    {/* Chin (iMac style) */}
                    {spec.chinHeight! > 0 && (
                        <mesh position={[0, -spec.displayHeight! / 2 + spec.chinHeight! / 2, 0.01]}>
                            <planeGeometry args={[spec.displayWidth, spec.chinHeight]} />
                            {bodyMaterial}
                        </mesh>
                    )}

                    {/* Screen Surface (Black Bezel Area) */}
                    <mesh position={[0, spec.chinHeight! / 2, 0.002]}>
                        <planeGeometry args={[spec.displayWidth! - 0.02, spec.displayHeight! - spec.chinHeight! - 0.02]} />
                        {bezelMaterial}
                    </mesh>

                    {/* Active Display */}
                    <mesh position={[0, spec.chinHeight! / 2, 0.004]}>
                        <planeGeometry args={[spec.screenWidth, spec.screenHeight]} />
                        {mediaUrl ? (
                            <ScreenMaterial url={mediaUrl} type={mediaType} aspectRatio={spec.screenWidth! / spec.screenHeight!} />
                        ) : (
                            <meshStandardMaterial color="#ffffff" />
                        )}
                    </mesh>

                    {/* Logo */}
                    {!isClay && logoUrl && spec.chinHeight! > 0 && (
                        <LogoPlane url={logoUrl} position={[0, -spec.displayHeight! / 2 + spec.chinHeight! / 2, 0.015]} rotation={[0, 0, 0]} size={[0.3, 0.3]} />
                    )}
                </group>
            )}

            {/* Stands */}
            {spec.standType === 'L-foot' && (
                <group position={[0, -1.8, -0.5]}>
                    <mesh rotation={[-0.1, 0, 0]}>
                        <boxGeometry args={[spec.standWidth, spec.standHeight, 0.1]} />
                        {bodyMaterial}
                    </mesh>
                    <mesh position={[0, -spec.standHeight! / 2, spec.standDepth! / 2]} rotation={[Math.PI / 2, 0, 0]}>
                        <boxGeometry args={[spec.standWidth, spec.standDepth, 0.1]} />
                        {bodyMaterial}
                    </mesh>
                </group>
            )}

            {spec.standType === 'arm' && (
                <group position={[0, 0, 0]}>
                    <mesh position={[0, 0, -0.5]}>
                        <cylinderGeometry args={[0.1, 0.1, spec.standHeight]} />
                        {bodyMaterial}
                    </mesh>
                </group>
            )}

            {/* Box Type (Mac Mini / Studio) */}
            {spec.type === 'box' && (
                <group position={[0, spec.boxHeight! / 2, 0]}>
                    <RoundedBox args={[spec.boxWidth!, spec.boxHeight!, spec.boxDepth!]} radius={spec.boxCornerRadius!} smoothness={16}>
                        {bodyMaterial}
                    </RoundedBox>
                    {/* Top Logo */}
                    {!isClay && logoUrl && (
                        <LogoPlane url={logoUrl} position={[0, spec.boxHeight! / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} size={[spec.boxWidth! * 0.4, spec.boxWidth! * 0.4]} />
                    )}
                    {/* Front light */}
                    {!isClay && (
                        <mesh position={[window.innerWidth > 0 ? spec.boxWidth! / 2 - 0.3 : 0, 0, spec.boxDepth! / 2 + 0.001]}>
                            <circleGeometry args={[0.015, 16]} />
                            <meshBasicMaterial color="#fff" />
                        </mesh>
                    )}
                </group>
            )}

            {/* Tower Type */}
            {spec.type === 'tower' && (
                <group position={[0, spec.towerHeight! / 2, 0]}>
                    <mesh>
                        <boxGeometry args={[spec.towerWidth, spec.towerHeight, spec.towerDepth]} />
                        {bodyMaterial}
                    </mesh>
                    {/* Feet/Handles simplified */}
                    <mesh position={[0, spec.towerHeight! / 2 + 0.5, 0]}>
                        <torusGeometry args={[spec.towerWidth! / 2, 0.1, 16, 32]} />
                        <meshStandardMaterial color="#ccc" metalness={1} roughness={0.2} />
                    </mesh>
                    <mesh position={[0, -spec.towerHeight! / 2 - 0.5, 0]}>
                        <torusGeometry args={[spec.towerWidth! / 2, 0.1, 16, 32]} />
                        <meshStandardMaterial color="#ccc" metalness={1} roughness={0.2} />
                    </mesh>
                </group>
            )}

            {/* Tower PC rendering (Dell XPS, etc) */}
            {(spec.type === 'tower' || spec.type === 'box') && (
                <group position={[0, spec.type === 'tower' ? -1 : 0, 0]}>
                    <mesh>
                        <boxGeometry args={[spec.towerWidth || spec.boxWidth || 1, spec.towerHeight || spec.boxHeight || 1, spec.towerDepth || spec.boxDepth || 1]} />
                        {bodyMaterial}
                    </mesh>
                    {/* Front Panel details */}
                    {!isClay && (
                        <mesh position={[0, 0, (spec.towerDepth || spec.boxDepth || 1) / 2 + 0.01]}>
                            <planeGeometry args={[(spec.towerWidth || spec.boxWidth || 1) * 0.9, (spec.towerHeight || spec.boxHeight || 1) * 0.9]} />
                            <meshStandardMaterial color={spec.hasGraterPattern ? "#111" : "#222"} metalness={0.5} roughness={0.5} />
                        </mesh>
                    )}
                </group>
            )}
        </group>
    );
};

export const DesktopMockup: React.FC<MockupProps> = (props) => (
    <Suspense fallback={null}>
        <DesktopContent {...props} />
    </Suspense>
);

export const TabletMockup: React.FC<MockupProps> = (props) => {
    const group = useRef<THREE.Group>(null);
    useMockupAnimation(group, props.isMoving || false, props.animationType || 'float');
    return (
        <group ref={group}>
            <mesh>
                <boxGeometry args={[4, 3, 0.1]} />
                <meshStandardMaterial color={props.color || "gray"} />
            </mesh>
        </group>
    );
};

export const WatchMockup: React.FC<MockupProps> = (props) => {
    const group = useRef<THREE.Group>(null);
    useMockupAnimation(group, props.isMoving || false, props.animationType || 'float');
    return (
        <group ref={group}>
            <mesh>
                <boxGeometry args={[1, 1.2, 0.3]} />
                <meshStandardMaterial color={props.color || "gray"} />
            </mesh>
        </group>
    );
};

export const BillboardMockup: React.FC<MockupProps> = (props) => {
    const group = useRef<THREE.Group>(null);
    useMockupAnimation(group, props.isMoving || false, props.animationType || 'float');
    return (
        <group ref={group}>
            <mesh>
                <boxGeometry args={[10, 5, 0.5]} />
                <meshStandardMaterial color={props.color || "gray"} />
            </mesh>
        </group>
    );
};

export const SignageMockup: React.FC<MockupProps> = (props) => {
    const group = useRef<THREE.Group>(null);
    useMockupAnimation(group, props.isMoving || false, props.animationType || 'float');
    return (
        <group ref={group}>
            <mesh>
                <boxGeometry args={[3, 1, 0.1]} />
                <meshStandardMaterial color={props.color || "gray"} />
            </mesh>
        </group>
    );
};
