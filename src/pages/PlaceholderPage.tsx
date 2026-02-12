
export default function PlaceholderPage({ title }: { title: string }) {
    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
            </div>
            <div className="h-[400px] w-full border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground bg-muted/10">
                <div className="text-center">
                    <h3 className="text-lg font-medium">Under Construction</h3>
                    <p className="text-sm text-muted-foreground mt-1">This module is being built.</p>
                </div>
            </div>
        </div>
    );
}
