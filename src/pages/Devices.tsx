
import { DEVICE_REGISTRY } from "@/lib/registry";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Laptop, Smartphone, Tablet, Watch } from "lucide-react";

const iconMap = {
    phone: Smartphone,
    laptop: Laptop,
    tablet: Tablet,
    watch: Watch
};

export default function Devices() {
    return (
        <div className="flex-1 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic">Device Library</h2>
                    <p className="text-muted-foreground font-medium mt-1">Global 3D mockups available for all workspaces.</p>
                </div>
                <Button className="h-12 px-8 font-black uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all">
                    <Plus className="mr-2 h-5 w-5" /> Import Model
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {DEVICE_REGISTRY.map((device) => {
                    const Icon = iconMap[device.type];
                    return (
                        <Card key={device.id} className="group overflow-hidden border-2 border-transparent hover:border-primary/20 transition-all rounded-[32px] shadow-sm hover:shadow-2xl bg-card/50 backdrop-blur-xl">
                            <CardHeader className="p-8 pb-4">
                                <div className="flex items-center justify-between">
                                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                        <Icon className="h-6 w-6" />
                                    </div>
                                    <div className="flex gap-1">
                                        <div className="h-4 w-4 rounded-full border border-white/20 shadow-sm" style={{ backgroundColor: device.color }} />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-8 pt-0">
                                <div className="text-4xl mb-4 group-hover:rotate-12 transition-transform duration-500">{device.image}</div>
                                <h3 className="text-xl font-black uppercase tracking-tight">{device.name}</h3>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mt-1">{device.type} • 3D Neural Mesh</p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
