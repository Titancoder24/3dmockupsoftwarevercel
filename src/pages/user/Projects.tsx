import { useState, useEffect } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Play, Download, Plus, Trash2, Clock, Box } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { ProjectService } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { Badge } from "@/components/ui/badge";

export default function UserProjects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        setProjects(ProjectService.getProjects());
    }, []);

    const handleDelete = (id: string) => {
        ProjectService.deleteProject(id);
        setProjects(ProjectService.getProjects());
    };

    const handleCreate = () => {
        const id = Math.random().toString(36).substr(2, 9);
        navigate(`/editor/${id}`);
    };

    return (
        <div className="flex-1 space-y-12 pb-20">
            <header className="flex items-end justify-between">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black tracking-tighter italic uppercase">Your Vault</h1>
                    <p className="text-muted-foreground text-sm font-medium tracking-wide">
                        {projects.length} of 50 project slots used
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="h-10 px-4 rounded-xl border-dashed opacity-50">Local-First Storage</Badge>
                    <Button onClick={handleCreate} disabled={projects.length >= 50} className="h-12 px-8 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest gap-2 shadow-xl active:scale-95 transition-all">
                        <Plus className="h-5 w-5" /> New Project
                    </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {/* Create New Card */}
                <div
                    onClick={handleCreate}
                    className="group border-2 border-dashed border-current/10 hover:border-blue-500/50 transition-all rounded-[40px] flex flex-col items-center justify-center p-12 cursor-pointer bg-current/[0.02] hover:bg-blue-500/[0.02] h-[340px] space-y-6"
                >
                    <div className="h-20 w-20 bg-current/5 group-hover:bg-blue-600 group-hover:text-white rounded-[32px] flex items-center justify-center transition-all duration-500 shadow-sm group-hover:shadow-blue-500/20 group-hover:rotate-12">
                        <Plus className="h-10 w-10" />
                    </div>
                    <div className="text-center">
                        <h3 className="font-black text-xl uppercase tracking-tighter italic">Initialize</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-1">New 3D Workspace</p>
                    </div>
                </div>

                {projects.map((project) => (
                    <Card key={project.id} className="group overflow-hidden relative cursor-pointer hover:shadow-2xl transition-all duration-700 h-[340px] bg-card border-border/60 rounded-[40px] hover:-translate-y-2 border-2">
                        <div className="absolute top-5 right-5 z-20">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="secondary" size="icon" className="h-10 w-10 rounded-2xl bg-background/80 backdrop-blur-md shadow-lg border border-white/10">
                                        <MoreHorizontal className="h-5 w-5 opacity-60" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[160px] border-2">
                                    <DropdownMenuLabel className="text-[10px] uppercase font-black opacity-30 px-3">Project Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => navigate(`/editor/${project.id}`)} className="rounded-xl px-3 py-2 text-sm font-bold gap-2">
                                        <Play className="h-4 w-4" /> Open Editor
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="rounded-xl px-3 py-2 text-sm font-bold gap-2">
                                        <Clock className="h-4 w-4" /> History
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator className="my-2" />
                                    <DropdownMenuItem onClick={() => handleDelete(project.id)} className="rounded-xl px-3 py-2 text-sm font-bold gap-2 text-red-500 focus:bg-red-500/10 focus:text-red-500 cursor-pointer">
                                        <Trash2 className="h-4 w-4" /> Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        {/* Preview Thumbnail */}
                        <div className="h-[200px] bg-gradient-to-br from-current/[0.04] to-current/[0.08] flex items-center justify-center group-hover:scale-105 transition-transform duration-700 relative overflow-hidden">
                            {project.neuralChassisUrl ? (
                                <img src={project.neuralChassisUrl} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                            ) : (
                                <Box className="h-16 w-16 opacity-10" />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center backdrop-blur-md">
                                <Button
                                    onClick={() => navigate(`/editor/${project.id}`)}
                                    className="bg-white text-black hover:bg-white rounded-2xl px-8 font-black uppercase tracking-widest text-[11px] h-12 shadow-2xl active:scale-95 transition-all"
                                >
                                    Launch Project
                                </Button>
                            </div>
                        </div>

                        <CardContent className="p-6 pb-2 space-y-1">
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="text-[9px] font-black uppercase tracking-widest h-5 px-2 bg-blue-500/10 text-blue-500 border-0">{project.deviceType}</Badge>
                                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: project.mockupColor }} title="Model Color" />
                            </div>
                            <h3 className="font-black text-lg uppercase tracking-tight italic truncate pt-1">{project.name}</h3>
                        </CardContent>
                        <CardFooter className="px-6 py-4 pt-0 flex items-center justify-between border-t bg-muted/5">
                            <div className="flex items-center gap-2 opacity-40">
                                <Clock className="h-3 w-3" />
                                <span className="text-[10px] font-black uppercase tracking-widest">
                                    {ProjectService.formatRelativeTime(project.updatedAt)} ago
                                </span>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-blue-500 transition-all">
                                <Download className="h-4 w-4" />
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
