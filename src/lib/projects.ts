
export interface TextLayer {
    id: string;
    text: string;
    font: string;
    fontSize: number;
    color: string;
    position: [number, number, number];
    letterSpacing?: number;
    lineHeight?: number;
    textAlign?: 'left' | 'center' | 'right';
    opacity?: number;
    maxWidth?: number;
}

export interface Project {
    id: string;
    name: string;
    deviceType: 'phone' | 'laptop' | 'tablet' | 'watch' | 'custom';
    mockupColor: string;
    backgroundColor: string;
    isMoving: boolean;
    zoom: number;
    animationType: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video';
    isClay?: boolean;
    logoUrl?: string;
    neuralChassisUrl?: string;
    deviceId?: string;
    textLayers: TextLayer[];
    updatedAt: number;
    // New Pro Features
    environmentPreset?: 'city' | 'dawn' | 'lobby' | 'apartment' | 'studio' | 'sunset' | 'night' | 'warehouse' | 'forest' | 'park';
    showReflections?: boolean;
    showBloom?: boolean; // Simulated volume light
    atmosphericEffect?: 'none' | 'dust-simple' | 'dust-gold' | 'stars-static' | 'stars- twinkle' | 'fireflies' | 'snow' | 'rain-blue' | 'drizzle' | 'embers' | 'ash' | 'bubbles' | 'pollen' | 'magic-purple' | 'magic-cyan' | 'fog-white' | 'fog-red' | 'fog-gold' | 'digital-green' | 'grid-moving' | 'confetti';
    backgroundType?: 'color' | 'gradient' | 'blob';
}

const STORAGE_KEY = 'mockup_studio_projects';
const MAX_PROJECTS = 50;

export const ProjectService = {
    getProjects: (): Project[] => {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error('Failed to parse projects from localStorage', e);
            return [];
        }
    },

    saveProject: (project: Omit<Project, 'updatedAt'>): { success: boolean, error?: string } => {
        const projects = ProjectService.getProjects();
        const existingIndex = projects.findIndex(p => p.id === project.id);

        if (existingIndex === -1 && projects.length >= MAX_PROJECTS) {
            return { success: false, error: `You have reached the limit of ${MAX_PROJECTS} projects.` };
        }

        const updatedProject: Project = { ...project, updatedAt: Date.now() };

        if (existingIndex !== -1) {
            projects[existingIndex] = updatedProject;
        } else {
            projects.unshift(updatedProject);
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
        return { success: true };
    },

    deleteProject: (id: string) => {
        const projects = ProjectService.getProjects();
        const filtered = projects.filter(p => p.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    },

    getProjectById: (id: string): Project | undefined => {
        const projects = ProjectService.getProjects();
        return projects.find(p => p.id === id);
    },

    formatRelativeTime: (timestamp: number): string => {
        const diff = Date.now() - timestamp;
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days}d`;
        if (hours > 0) return `${hours}h`;
        if (minutes > 0) return `${minutes}m`;
        return 'now';
    }
};
