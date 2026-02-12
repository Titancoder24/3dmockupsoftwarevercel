
export interface NeuralMesh {
    id: string;
    name: string;
    type: string;
    code: string;               // AI-generated Three.js code
    frontImageUrl: string;       // Reference image (front)
    backImageUrl: string;        // Reference image (back)
    thumbnailUrl: string;
    style: 'realistic' | 'clay';
    createdAt: number;
}

const REGISTRY_KEY = 'neural_mesh_registry';

export const NeuralRegistry = {
    getMeshes: (): NeuralMesh[] => {
        const data = localStorage.getItem(REGISTRY_KEY);
        if (!data) return [];
        try {
            return JSON.parse(data);
        } catch {
            return [];
        }
    },

    registerMesh: (mesh: Omit<NeuralMesh, 'createdAt' | 'id'>): NeuralMesh => {
        const meshes = NeuralRegistry.getMeshes();
        const newMesh: NeuralMesh = {
            ...mesh,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: Date.now()
        };
        meshes.unshift(newMesh);
        localStorage.setItem(REGISTRY_KEY, JSON.stringify(meshes));
        return newMesh;
    },

    deleteMesh: (id: string) => {
        const meshes = NeuralRegistry.getMeshes();
        const filtered = meshes.filter(m => m.id !== id);
        localStorage.setItem(REGISTRY_KEY, JSON.stringify(filtered));
    },

    getMeshById: (id: string): NeuralMesh | undefined => {
        return NeuralRegistry.getMeshes().find(m => m.id === id);
    }
};
