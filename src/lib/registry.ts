import { MousePointer2, Move, RotateCcw, Zap, Play, Plus, Smartphone, Laptop, Tablet, Watch, Monitor, AppWindow, Globe, Layout, Disc } from "lucide-react";

export interface Device {
    id: string;
    name: string;
    type: 'phone' | 'laptop' | 'desktop' | 'tablet' | 'watch' | 'billboard' | 'signage' | 'browser';
    color: string;
    icon: any;
}

export interface AnimationPreset {
    id: string;
    name: string;
    icon: any;
}

export const DEVICE_REGISTRY: Device[] = [
    // --- PHONES ---
    // iPhone 17 Series (2025–2026)
    { id: 'iphone-17-ultra-pro-max', name: 'iPhone 17 Ultra Pro Max', type: 'phone', color: '#1a1a1c', icon: Smartphone },
    { id: 'iphone-17-pro', name: 'iPhone 17 Pro', type: 'phone', color: '#3d3d3f', icon: Smartphone },
    { id: 'iphone-17', name: 'iPhone 17', type: 'phone', color: '#e8e8e3', icon: Smartphone },
    { id: 'iphone-17e', name: 'iPhone 17e', type: 'phone', color: '#f5f5f0', icon: Smartphone },

    // iPhone 16 Series (2024)
    { id: 'iphone-16-ultra-pro-max', name: 'iPhone 16 Ultra Pro Max', type: 'phone', color: '#2a2a2a', icon: Smartphone },
    { id: 'iphone-16-pro', name: 'iPhone 16 Pro', type: 'phone', color: '#3b3324', icon: Smartphone },
    { id: 'iphone-16-plus', name: 'iPhone 16 Plus', type: 'phone', color: '#b6cede', icon: Smartphone },
    { id: 'iphone-16', name: 'iPhone 16', type: 'phone', color: '#b6cede', icon: Smartphone },
    { id: 'iphone-16e', name: 'iPhone 16e', type: 'phone', color: '#f5f5f0', icon: Smartphone },

    // iPhone 15 Series (2023)
    { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max', type: 'phone', color: '#2a2a2e', icon: Smartphone },
    { id: 'iphone-15-pro', name: 'iPhone 15 Pro', type: 'phone', color: '#444444', icon: Smartphone },
    { id: 'iphone-15-plus', name: 'iPhone 15 Plus', type: 'phone', color: '#e3e4d3', icon: Smartphone },
    { id: 'iphone-15', name: 'iPhone 15', type: 'phone', color: '#cad4c4', icon: Smartphone },

    // iPhone 14 Series (2022)
    { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', type: 'phone', color: '#3c3c3c', icon: Smartphone },
    { id: 'iphone-14-pro', name: 'iPhone 14 Pro', type: 'phone', color: '#554d56', icon: Smartphone },
    { id: 'iphone-14-plus', name: 'iPhone 14 Plus', type: 'phone', color: '#a0b4c7', icon: Smartphone },
    { id: 'iphone-14', name: 'iPhone 14', type: 'phone', color: '#e8d2cf', icon: Smartphone },

    // iPhone 13 Series (2021)
    { id: 'iphone-13-pro-max', name: 'iPhone 13 Pro Max', type: 'phone', color: '#f0e6d3', icon: Smartphone },
    { id: 'iphone-13-pro', name: 'iPhone 13 Pro', type: 'phone', color: '#576856', icon: Smartphone },
    { id: 'iphone-13', name: 'iPhone 13', type: 'phone', color: '#fae0d8', icon: Smartphone },
    { id: 'iphone-13-mini', name: 'iPhone 13 mini', type: 'phone', color: '#fc3d54', icon: Smartphone },

    // iPhone 12 Series (2020)
    { id: 'iphone-12-pro-max', name: 'iPhone 12 Pro Max', type: 'phone', color: '#565657', icon: Smartphone },
    { id: 'iphone-12-pro', name: 'iPhone 12 Pro', type: 'phone', color: '#2b4c6f', icon: Smartphone },
    { id: 'iphone-12', name: 'iPhone 12', type: 'phone', color: '#f5f5f0', icon: Smartphone },
    { id: 'iphone-12-mini', name: 'iPhone 12 mini', type: 'phone', color: '#33475b', icon: Smartphone },

    // iPhone 11 Series (2019)
    { id: 'iphone-11-pro-max', name: 'iPhone 11 Pro Max', type: 'phone', color: '#3b3b3d', icon: Smartphone },
    { id: 'iphone-11-pro', name: 'iPhone 11 Pro', type: 'phone', color: '#4e5b4e', icon: Smartphone },
    { id: 'iphone-11', name: 'iPhone 11', type: 'phone', color: '#aee1cd', icon: Smartphone },

    // iPhone X Series (2017–2018)
    { id: 'iphone-xs-max', name: 'iPhone XS Max', type: 'phone', color: '#2b2b2b', icon: Smartphone },
    { id: 'iphone-xs', name: 'iPhone XS', type: 'phone', color: '#f5f5f0', icon: Smartphone },
    { id: 'iphone-xr', name: 'iPhone XR', type: 'phone', color: '#43495a', icon: Smartphone },
    { id: 'iphone-x', name: 'iPhone X', type: 'phone', color: '#e3e4e5', icon: Smartphone },

    // Samsung Phones
    { id: 'galaxy-s25-ultra', name: 'Samsung Galaxy S25 Ultra', type: 'phone', color: '#1a1a1a', icon: Smartphone },
    { id: 'galaxy-s25-plus', name: 'Samsung Galaxy S25+', type: 'phone', color: '#1b2838', icon: Smartphone },
    { id: 'galaxy-s25', name: 'Samsung Galaxy S25', type: 'phone', color: '#c4d7e0', icon: Smartphone },
    { id: 'galaxy-s24-ultra', name: 'Samsung Galaxy S24 Ultra', type: 'phone', color: '#9d8abd', icon: Smartphone },
    { id: 'galaxy-note-20-ultra', name: 'Samsung Galaxy Note 20 Ultra', type: 'phone', color: '#c9a882', icon: Smartphone },
    { id: 'galaxy-z-fold-6', name: 'Samsung Galaxy Z Fold 6', type: 'phone', color: '#1b2838', icon: Smartphone },

    // Google Pixel Phones
    { id: 'pixel-9-pro-xl', name: 'Google Pixel 9 Pro XL', type: 'phone', color: '#1a1a1a', icon: Smartphone },
    { id: 'pixel-9-pro', name: 'Google Pixel 9 Pro', type: 'phone', color: '#b5ad9e', icon: Smartphone },
    { id: 'pixel-9', name: 'Google Pixel 9', type: 'phone', color: '#e8e4df', icon: Smartphone },
    { id: 'pixel-9a', name: 'Google Pixel 9a', type: 'phone', color: '#e8e4df', icon: Smartphone },

    // --- LAPTOPS ---
    { id: 'macbook-air-m1-13', name: 'MacBook Air M1 13"', type: 'laptop', color: '#7d7e80', icon: Laptop },
    { id: 'macbook-air-m2-13', name: 'MacBook Air M2 13"', type: 'laptop', color: '#2e3239', icon: Laptop },
    { id: 'macbook-air-m3-15', name: 'MacBook Air M3 15"', type: 'laptop', color: '#2e3239', icon: Laptop },
    { id: 'macbook-air-m4-13', name: 'MacBook Air M4 13"', type: 'laptop', color: '#e3e4e6', icon: Laptop },
    { id: 'macbook-pro-14', name: 'MacBook Pro 14"', type: 'laptop', color: '#1d1d1f', icon: Laptop },
    { id: 'macbook-pro-16', name: 'MacBook Pro 16"', type: 'laptop', color: '#1d1d1f', icon: Laptop },

    // --- DESKTOPS ---
    { id: 'imac-24-m4', name: 'iMac 24" M4', type: 'desktop', color: '#5b9bd5', icon: Monitor },
    { id: 'imac-24-m1', name: 'iMac 24" M1', type: 'desktop', color: '#f4c2c2', icon: Monitor },
    { id: 'imac-27-5k', name: 'iMac 27" 5K', type: 'desktop', color: '#e3e4e6', icon: Monitor },
    { id: 'mac-mini-m4', name: 'Mac Mini M4', type: 'desktop', color: '#e3e4e6', icon: Disc },
    { id: 'mac-studio', name: 'Mac Studio', type: 'desktop', color: '#e3e4e6', icon: Disc },
    { id: 'mac-pro-tower', name: 'Mac Pro Tower', type: 'desktop', color: '#c0c0c0', icon: Monitor },
    { id: 'pro-display-xdr', name: 'Pro Display XDR 32"', type: 'desktop', color: '#e3e4e6', icon: Monitor },
    { id: 'smart-tv-55', name: 'Smart TV 55"', type: 'desktop', color: '#1a1a1a', icon: Monitor },
    { id: 'dell-xps-desktop', name: 'Dell XPS Tower', type: 'desktop', color: '#1a1a1a', icon: Monitor },
    { id: 'hp-envy-aio', name: 'HP Envy 34" AIO', type: 'desktop', color: '#2a2a2a', icon: Monitor },
    { id: 'surface-studio', name: 'Surface Studio 2', type: 'desktop', color: '#c0c0c0', icon: Monitor },
    { id: 'gaming-pc-rgb', name: 'Gaming PC (RGB)', type: 'desktop', color: '#000000', icon: Monitor },
    { id: 'mac-pro-rack', name: 'Mac Pro Rack', type: 'desktop', color: '#c0c0c0', icon: Disc },

    // --- BROWSERS (Ultra 3D) ---
    { id: 'browser-safari-light', name: 'Safari Light 3D', type: 'browser', color: '#f5f5f7', icon: Globe },
    { id: 'browser-safari-dark', name: 'Safari Dark 3D', type: 'browser', color: '#1e1e1e', icon: Globe },
    { id: 'browser-chrome-glass', name: 'Chrome Glass', type: 'browser', color: '#ffffff', icon: Globe },
    { id: 'browser-arc-style', name: 'Arc Browser', type: 'browser', color: '#ffdac2', icon: Layout },
    { id: 'browser-firefox-floating', name: 'Firefox Floating', type: 'browser', color: '#2b2a33', icon: Globe },
    { id: 'browser-stacked-3', name: 'Triple Stack', type: 'browser', color: '#ffffff', icon: AppWindow },
    { id: 'browser-mobile-view', name: 'Mobile Browser View', type: 'browser', color: '#ffffff', icon: Layout },
    { id: 'code-window-dark', name: 'VS Code Window', type: 'browser', color: '#1e1e1e', icon: AppWindow },

    // --- TABLETS ---
    { id: 'ipad-pro-13-m4', name: 'iPad Pro 13" M4', type: 'tablet', color: '#1d1d1f', icon: Tablet },
    { id: 'ipad-pro-11-m4', name: 'iPad Pro 11" M4', type: 'tablet', color: '#1d1d1f', icon: Tablet },
    { id: 'ipad-air-13-m3', name: 'iPad Air 13" M3', type: 'tablet', color: '#7d7e80', icon: Tablet },
    { id: 'ipad-air-11-m3', name: 'iPad Air 11" M3', type: 'tablet', color: '#7d7e80', icon: Tablet },
    { id: 'ipad-10th-gen', name: 'iPad 10th Gen', type: 'tablet', color: '#5e97c1', icon: Tablet },
    { id: 'ipad-mini-7', name: 'iPad Mini 7', type: 'tablet', color: '#c9b1d9', icon: Tablet },

    // --- WATCHES ---
    { id: 'apple-watch-ultra-2', name: 'Apple Watch Ultra 2', type: 'watch', color: '#c4b69e', icon: Watch },
    { id: 'apple-watch-series-10-46', name: 'Apple Watch Series 10 46mm', type: 'watch', color: '#1a1a1a', icon: Watch },
    { id: 'apple-watch-series-10-42', name: 'Apple Watch Series 10 42mm', type: 'watch', color: '#e8c4b0', icon: Watch },
    { id: 'apple-watch-se-3', name: 'Apple Watch SE 3', type: 'watch', color: '#e3e4e6', icon: Watch },

    // --- BILLBOARDS ---
    { id: 'highway-billboard', name: 'Highway Billboard', type: 'billboard', color: '#555555', icon: MousePointer2 }, // Placeholder icon
    { id: 'street-poster', name: 'Street Poster Billboard', type: 'billboard', color: '#333333', icon: MousePointer2 },
    { id: 'digital-led-billboard', name: 'Digital LED Billboard', type: 'billboard', color: '#444444', icon: MousePointer2 },
    { id: 'pylon-totem', name: 'Pylon/Totem Sign', type: 'billboard', color: '#333333', icon: MousePointer2 },

    // --- SIGNAGE ---
    { id: 'shop-front-signage', name: 'Shop Front Signage', type: 'signage', color: '#1a1a1a', icon: MousePointer2 },
    { id: 'shop-window-display', name: 'Shop Window Display', type: 'signage', color: '#2a2a2a', icon: MousePointer2 },
    { id: 'a-frame-sign', name: 'A-Frame Sidewalk Sign', type: 'signage', color: '#3d3028', icon: MousePointer2 },
    { id: 'hanging-blade-sign', name: 'Hanging Blade Sign', type: 'signage', color: '#1a1a1a', icon: MousePointer2 },
];

export const ANIMATION_REGISTRY: AnimationPreset[] = [
    // Core
    { id: 'none', name: 'Static Focus', icon: MousePointer2 },
    { id: 'float', name: 'Levitate', icon: Move },
    { id: 'spin', name: 'Orbital Spin', icon: RotateCcw },
    { id: 'tilt', name: 'Interactive Tilt', icon: Zap },

    // Smooth Entry
    { id: 'fade-up', name: 'Fade Up', icon: Play },
    { id: 'fade-down', name: 'Fade Down', icon: Play },
    { id: 'slide-right', name: 'Slide Right', icon: Play },
    { id: 'slide-left', name: 'Slide Left', icon: Play },
    { id: 'zoom-in', name: 'Zoom In', icon: Play },
    { id: 'zoom-out', name: 'Zoom Out', icon: Play },

    // Cinematic
    { id: 'hero-reveal', name: 'Hero Reveal', icon: Play },
    { id: 'dutch-angle', name: 'Dutch Angle', icon: Play },
    { id: 'pan-cinematic', name: 'Cinematic Pan', icon: Play },
    { id: 'orbit-slow', name: 'Slow Orbit', icon: RotateCcw },
    { id: 'orbit-fast', name: 'Fast Orbit', icon: RotateCcw },
    { id: 'turn-reveal', name: 'Turn Reveal', icon: Play },

    // Product/SaaS
    { id: 'hover-card', name: 'Hover Card', icon: Move },
    { id: 'stack-glide', name: 'Stack Glide', icon: Move },
    { id: 'flip-x', name: 'Flip Horizontal', icon: RotateCcw },
    { id: 'flip-y', name: 'Flip Vertical', icon: RotateCcw },
    { id: 'pop-up', name: 'Pop Up', icon: Plus },
    { id: 'feature-highlight', name: 'Feature Highlight', icon: Zap },
    { id: 'scroll-down', name: 'Scroll Down', icon: Move },

    // Dynamic
    { id: 'bounce-entry', name: 'Bounce Entry', icon: Play },
    { id: 'elastic', name: 'Elastic', icon: Zap },
    { id: 'wobble', name: 'Wobble', icon: Zap },
    { id: 'jelly', name: 'Jelly', icon: Zap },
    { id: 'swing', name: 'Swing', icon: Move },
    { id: 'tada', name: 'Tada!', icon: Zap },
    { id: 'heartbeat', name: 'Heartbeat', icon: Plus },

    // Professional
    { id: 'iso-float', name: 'Isometric Float', icon: Move },
    { id: 'quarter-turn', name: 'Quarter Turn', icon: RotateCcw },
    { id: 'side-peek', name: 'Side Peek', icon: Move },
    { id: 'diagonal-drop', name: 'Diagonal Drop', icon: Move },
    { id: 'spiral-up', name: 'Spiral Up', icon: RotateCcw },

    // Abstract
    { id: 'figure-8', name: 'Figure 8', icon: Move },
    { id: 'pendulum', name: 'Pendulum', icon: Move },
    { id: 'corkscrew', name: 'Corkscrew', icon: RotateCcw },
    { id: 'wave', name: 'Wave', icon: Move },
    { id: 'zig-zag', name: 'Zig Zag', icon: Zap },

    // Intense
    { id: 'glitch-motion', name: 'Glitch', icon: Zap },
    { id: 'hyper-spin', name: 'Hyper Spin', icon: RotateCcw },
    { id: 'shake', name: 'Shake', icon: Zap },
    { id: 'vibrate', name: 'Vibrate', icon: Zap },

    // Presentation
    { id: 'present-left', name: 'Present Left', icon: Play },
    { id: 'present-right', name: 'Present Right', icon: Play },
    { id: 'drop-bounce', name: 'Drop & Bounce', icon: Play },
    { id: 'rise-float', name: 'Rise & Float', icon: Play },
    { id: 'expand', name: 'Expand', icon: Plus },
    { id: 'contract', name: 'Contract', icon: Plus },

    // --- PREMIUM: SaaS Explainer (World-Class) ---
    { id: 'saas-orbiter', name: 'SaaS Orbiter', icon: RotateCcw },
    { id: 'app-launch-pop', name: 'App Launch', icon: Zap },
    { id: 'dashboard-tilt', name: 'Dashboard Tilt', icon: Move },
    { id: 'ui-scroll-reveal', name: 'UI Scroll Reveal', icon: Play },
    { id: 'notification-pop', name: 'Notify Pop', icon: Plus },
    { id: 'card-fan-reveal', name: 'Card Fan Reveal', icon: Play },
    { id: 'smooth-axis-spin', name: 'Smooth Axis', icon: RotateCcw },
    { id: 'hero-float-pro', name: 'Hero Float Pro', icon: Move },

    // --- PREMIUM: VFX / Glitch / Crazy (Creative) ---
    { id: 'pixel-assemble', name: 'Pixel Assemble', icon: Zap }, // To implement as scale/flicker
    { id: 'digital-noise', name: 'Digital Noise', icon: Zap },
    { id: 'hologram-pulse', name: 'Hologram Pulse', icon: Zap },
    { id: 'cyber-glitch-heavy', name: 'Cyber Glitch', icon: Zap },
    { id: 'warp-speed', name: 'Warp Speed', icon: Play },
    { id: 'quantum-float', name: 'Quantum Float', icon: Move },
    { id: 'matrix-rain', name: 'Matrix Jitter', icon: Zap },
    { id: 'neon-flicker', name: 'Neon Flicker', icon: Zap },
    { id: 'rgb-split-shake', name: 'RGB Earthquake', icon: Zap },
    { id: 'liquid-metal', name: 'Liquid Metal', icon: Move },
    { id: 'dimension-jump', name: 'Dimension Jump', icon: Play },
    { id: 'time-stop', name: 'Time Stop', icon: Move },
    { id: 'gravity-loss', name: 'Gravity Loss', icon: Move },
];
