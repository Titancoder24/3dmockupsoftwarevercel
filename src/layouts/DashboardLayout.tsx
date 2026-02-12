
import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, Search, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

export default function DashboardLayout() {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        if (isDark) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    }, [isDark]);

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden font-sans antialiased text-foreground">
            <Sidebar />
            <main className="flex-1 flex flex-col overflow-hidden relative transition-all duration-300">
                <header className="h-16 border-b bg-background px-6 flex items-center justify-between sticky top-0 z-40">
                    <div className="flex items-center gap-4 w-full max-w-md">
                        <div className="relative w-full">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="search"
                                placeholder="Search devices, templates..."
                                className="w-full pl-9 bg-muted/50 border-none focus-visible:ring-1 transition-all"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={() => setIsDark(!isDark)}>
                            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground relative">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-600 border border-background"></span>
                        </Button>
                    </div>
                </header>
                <ScrollArea className="flex-1 w-full">
                    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
                        <Outlet />
                    </div>
                </ScrollArea>
            </main>
        </div>
    );
}
