
import { MousePointer2, Move, RotateCcw, Zap, Play, Plus } from "lucide-react";

export interface Device {
    id: string;
    name: string;
    type: 'phone' | 'laptop' | 'tablet' | 'watch';
    color: string;
    image: string;
}

export interface AnimationPreset {
    id: string;
    name: string;
    icon: any;
}

export const DEVICE_REGISTRY: Device[] = [
    // iPhone 17 Series (2025–2026)
    { id: 'iphone-17-ultra-pro-max', name: 'iPhone 17 Ultra Pro Max', type: 'phone', color: '#2a2a2a', image: '📱' },
    { id: 'iphone-17-pro', name: 'iPhone 17 Pro', type: 'phone', color: '#1a1a1a', image: '📱' },
    { id: 'iphone-17', name: 'iPhone 17', type: 'phone', color: '#1a1a1a', image: '📱' },
    { id: 'iphone-17e', name: 'iPhone 17e', type: 'phone', color: '#1a1a1a', image: '📱' },

    // iPhone 16 Series (2024)
    { id: 'iphone-16-ultra-pro-max', name: 'iPhone 16 Ultra Pro Max', type: 'phone', color: '#2a2a2a', image: '📱' },
    { id: 'iphone-16-pro', name: 'iPhone 16 Pro', type: 'phone', color: '#8e8e93', image: '📱' },
    { id: 'iphone-16-plus', name: 'iPhone 16 Plus', type: 'phone', color: '#8e8e93', image: '📱' },
    { id: 'iphone-16', name: 'iPhone 16', type: 'phone', color: '#8e8e93', image: '📱' },
    { id: 'iphone-16e', name: 'iPhone 16e', type: 'phone', color: '#8e8e93', image: '📱' },

    // iPhone 15 Series (2023)
    { id: 'iphone-15-pro-max', name: 'iPhone 15 Pro Max', type: 'phone', color: '#444444', image: '📱' },
    { id: 'iphone-15-pro', name: 'iPhone 15 Pro', type: 'phone', color: '#444444', image: '📱' },
    { id: 'iphone-15-plus', name: 'iPhone 15 Plus', type: 'phone', color: '#f5f5f7', image: '📱' },
    { id: 'iphone-15', name: 'iPhone 15', type: 'phone', color: '#f5f5f7', image: '📱' },

    // iPhone 14 Series (2022)
    { id: 'iphone-14-pro-max', name: 'iPhone 14 Pro Max', type: 'phone', color: '#554d56', image: '📱' },
    { id: 'iphone-14-pro', name: 'iPhone 14 Pro', type: 'phone', color: '#554d56', image: '📱' },
    { id: 'iphone-14-plus', name: 'iPhone 14 Plus', type: 'phone', color: '#554d56', image: '📱' },
    { id: 'iphone-14', name: 'iPhone 14', type: 'phone', color: '#554d56', image: '📱' },

    // iPhone 13 Series (2021)
    { id: 'iphone-13-pro-max', name: 'iPhone 13 Pro Max', type: 'phone', color: '#a7c1d9', image: '📱' },
    { id: 'iphone-13-pro', name: 'iPhone 13 Pro', type: 'phone', color: '#a7c1d9', image: '📱' },
    { id: 'iphone-13', name: 'iPhone 13', type: 'phone', color: '#2b3a4a', image: '📱' },
    { id: 'iphone-13-mini', name: 'iPhone 13 mini', type: 'phone', color: '#2b3a4a', image: '📱' },

    // iPhone 12 Series (2020)
    { id: 'iphone-12-pro-max', name: 'iPhone 12 Pro Max', type: 'phone', color: '#2b3a4a', image: '📱' },
    { id: 'iphone-12-pro', name: 'iPhone 12 Pro', type: 'phone', color: '#2b3a4a', image: '📱' },
    { id: 'iphone-12', name: 'iPhone 12', type: 'phone', color: '#2b3a4a', image: '📱' },
    { id: 'iphone-12-mini', name: 'iPhone 12 mini', type: 'phone', color: '#2b3a4a', image: '📱' },

    // iPhone 11 Series (2019)
    { id: 'iphone-11-pro-max', name: 'iPhone 11 Pro Max', type: 'phone', color: '#4e5b4e', image: '📱' },
    { id: 'iphone-11-pro', name: 'iPhone 11 Pro', type: 'phone', color: '#4e5b4e', image: '📱' },
    { id: 'iphone-11', name: 'iPhone 11', type: 'phone', color: '#4e5b4e', image: '📱' },

    // iPhone X Series (2017–2018)
    { id: 'iphone-xs-max', name: 'iPhone XS Max', type: 'phone', color: '#e3e4e5', image: '📱' },
    { id: 'iphone-xs', name: 'iPhone XS', type: 'phone', color: '#e3e4e5', image: '📱' },
    { id: 'iphone-xr', name: 'iPhone XR', type: 'phone', color: '#e3e4e5', image: '📱' },
    { id: 'iphone-x', name: 'iPhone X', type: 'phone', color: '#e3e4e5', image: '📱' },

    // Others
    { id: 'laptop-1', name: 'MacBook Pro 16', type: 'laptop', color: '#2e2e2e', image: '💻' },
    { id: 'tablet-1', name: 'iPad Air', type: 'tablet', color: '#3c3c3c', image: '平板' },
    { id: 'watch-1', name: 'Apple Watch Ultra', type: 'watch', color: '#d1d1d1', image: '⌚' },
];

export const ANIMATION_REGISTRY: AnimationPreset[] = [
    { id: 'none', name: 'Static', icon: MousePointer2 },
    { id: 'float', name: 'Floating', icon: Move },
    { id: 'spin', name: 'Infinite Spin', icon: RotateCcw },
    { id: 'tilt', name: 'Smooth Tilt', icon: Zap },
    { id: 'bounce', name: 'Bounce Reveal', icon: Play },
    { id: 'pulse', name: 'Pulse Breath', icon: Plus },
];
