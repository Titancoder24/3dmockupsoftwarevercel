
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Settings,
    Users,
    Video,
    LogOut,
    ChevronLeft,
    ChevronRight,
    MonitorPlay,
    Brain
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
    { name: "Overview", icon: LayoutDashboard, path: "/admin/overview" },
    { name: "AI Mockup Lab", icon: Brain, path: "/admin/generator" },
    { name: "Devices", icon: MonitorPlay, path: "/admin/devices" },
    { name: "Motion Animation", icon: Video, path: "/admin/templates" },
    { name: "Users", icon: Users, path: "/admin/users", adminOnly: true },
    { name: "Settings", icon: Settings, path: "/admin/settings" },
];

export function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    return (
        <motion.div
            initial={{ width: 240 }}
            animate={{ width: collapsed ? 80 : 240 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={cn(
                "relative flex flex-col h-screen border-r bg-card z-50 transition-all duration-300 ease-in-out hidden md:flex",
                collapsed ? "w-20" : "w-60"
            )}
        >
            <div className="flex items-center justify-between p-4 h-16 border-b">
                <div className={cn("flex items-center gap-2 overflow-hidden", collapsed && "justify-center w-full")}>
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
                        M
                    </div>
                    {!collapsed && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="font-bold text-lg whitespace-nowrap"
                        >
                            Mockup Studio
                        </motion.span>
                    )}
                </div>
                {!collapsed && (
                    <Button variant="ghost" size="icon" className="h-6 w-6 ml-auto" onClick={() => setCollapsed(true)}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                )}
            </div>

            {collapsed && (
                <div className="flex justify-center py-2 border-b">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setCollapsed(false)}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            )}

            <div className="flex-1 py-6 flex flex-col gap-1 px-3">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group relative",
                                isActive
                                    ? "bg-primary text-primary-foreground shadow-sm"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                collapsed ? "justify-center px-2" : ""
                            )}
                        >
                            <item.icon className={cn("h-5 w-5 shrink-0 transition-transform duration-200", isActive && "scale-105")} />
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="font-medium whitespace-nowrap"
                                >
                                    {item.name}
                                </motion.span>
                            )}
                            {collapsed && (
                                <div className="absolute left-full ml-2 rounded-md bg-popover px-2 py-1 text-xs text-popover-foreground opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap border shadow-sm pointer-events-none">
                                    {item.name}
                                </div>
                            )}
                        </Link>
                    );
                })}
            </div>

            <div className="p-4 border-t mt-auto">
                <div className={cn("flex items-center gap-3", collapsed ? "justify-center" : "")}>
                    <Avatar className="h-9 w-9 border cursor-pointer hover:ring-2 ring-primary/20 transition-all">
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>AD</AvatarFallback>
                    </Avatar>
                    {!collapsed && (
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-medium truncate">Admin User</span>
                            <span className="text-xs text-muted-foreground truncate">admin@mockup.com</span>
                        </div>
                    )}
                </div>
                {!collapsed && (
                    <Button variant="ghost" className="w-full mt-4 justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" size="sm">
                        <LogOut className="mr-2 h-4 w-4" />
                        Log out
                    </Button>
                )}
            </div>
        </motion.div>
    );
}
