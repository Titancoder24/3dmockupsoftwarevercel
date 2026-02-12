
import { ANIMATION_REGISTRY } from "@/lib/registry";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Animations() {
    return (
        <div className="flex-1 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter uppercase italic">Motion Animation</h2>
                    <p className="text-muted-foreground font-medium mt-1">Cinematic transition presets for high-impact videos.</p>
                </div>
                <Button className="h-12 px-8 font-black uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all">
                    <Plus className="mr-2 h-5 w-5" /> Design Motion
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {ANIMATION_REGISTRY.map((preset) => (
                    <Card key={preset.id} className="group overflow-hidden border-2 border-transparent hover:border-blue-500/20 transition-all rounded-[32px] shadow-sm hover:shadow-2xl bg-card/50 backdrop-blur-xl cursor-pointer">
                        <CardContent className="p-8">
                            <div className="flex flex-col items-center text-center gap-6">
                                <div className="h-20 w-20 rounded-[28px] bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-inner">
                                    <preset.icon className="h-10 w-10 group-hover:scale-110 transition-transform" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black uppercase tracking-tight">{preset.name}</h3>
                                    <div className="flex items-center justify-center gap-2 mt-2">
                                        <div className="h-1.5 w-1.5 rounded-full bg-blue-500 opacity-40" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Physics-Based Curve</p>
                                    </div>
                                </div>
                                <div className="w-full h-1 bg-current/5 rounded-full overflow-hidden">
                                    <div className="h-full w-0 group-hover:w-full bg-blue-500 transition-all duration-700 ease-out" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
