
import { Outlet, Link } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, LayoutGrid, Monitor, Settings } from "lucide-react";


export default function UserLayout() {
    return (
        <div className="flex h-screen w-full bg-background font-sans antialiased text-foreground selection:bg-primary/20">
            {/* Simplified User Sidebar */}
            <aside className="w-16 flex flex-col items-center py-6 gap-6 border-r bg-card">
                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold shrink-0">
                    M
                </div>
                <nav className="flex flex-col gap-4 mt-4">
                    <Link to="/" className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                        <LayoutGrid className="h-5 w-5" />
                    </Link>
                    <Link to="/editor" className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <Plus className="h-5 w-5" />
                    </Link>
                    <Link to="/devices" className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <Monitor className="h-5 w-5" />
                    </Link>
                </nav>
                <div className="mt-auto flex flex-col gap-4">
                    <Link to="/settings" className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <Settings className="h-5 w-5" />
                    </Link>
                    <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-transparent hover:ring-primary/20 transition-all">
                        <AvatarImage src="https://github.com/shadcn.png" />
                        <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#fafafa] dark:bg-[#050505]">
                <ScrollArea className="flex-1">
                    <div className="p-12 max-w-[1600px] mx-auto pb-32">
                        <Outlet />
                    </div>
                </ScrollArea>
            </main>
        </div>
    );
}
