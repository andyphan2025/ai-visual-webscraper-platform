import { useState, useRef, useEffect, ReactNode } from 'react'
import { GripVertical } from 'lucide-react'
import { cn } from '../lib/utils'

interface ResizableLayoutProps {
    main: ReactNode;
    sidebar: ReactNode;
    initialSidebarWidth?: number;
    minSidebarWidth?: number;
    maxSidebarWidth?: number;
}

export function ResizableLayout({
    main,
    sidebar,
    initialSidebarWidth = 30,
    minSidebarWidth = 20,
    maxSidebarWidth = 80
}: ResizableLayoutProps) {
    const [sidebarWidth, setSidebarWidth] = useState(initialSidebarWidth); // percentage
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const stopResizing = () => {
            setIsDragging(false);
        };

        const resize = (e: MouseEvent) => {
            if (!containerRef.current) return;

            const containerRect = containerRef.current.getBoundingClientRect();
            const newWidth = ((containerRect.right - e.clientX) / containerRect.width) * 100;

            if (newWidth >= minSidebarWidth && newWidth <= maxSidebarWidth) {
                setSidebarWidth(newWidth);
            }
        };

        if (isDragging) {
            window.addEventListener('mousemove', resize);
            window.addEventListener('mouseup', stopResizing);
        }
        return () => {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
        };
    }, [isDragging, minSidebarWidth, maxSidebarWidth]);

    const startResizing = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    return (
        <div ref={containerRef} className="h-screen w-full bg-background overflow-hidden flex">
            {/* Main Content Area */}
            <div
                className={cn("h-full bg-slate-50 relative transition-all duration-75 ease-out", isDragging && "pointer-events-none select-none")}
                style={{ width: `${100 - sidebarWidth}%` }}
            >
                <div className={cn("absolute inset-0 z-0", isDragging && "pointer-events-none")}>
                    {main}
                </div>
                {isDragging && <div className="absolute inset-0 z-10 bg-transparent" />}
            </div>

            {/* Custom Splitter */}
            <div
                className="w-1.5 h-full bg-border/50 hover:bg-primary/50 cursor-col-resize z-50 flex items-center justify-center group transition-colors relative"
                onMouseDown={startResizing}
            >
                <div className="h-8 w-1 rounded-full bg-border group-hover:bg-primary transition-colors flex items-center justify-center p-0.5">
                    <GripVertical className="h-3 w-3 text-muted-foreground group-hover:text-primary-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                {isDragging && <div className="fixed inset-0 z-50 cursor-col-resize" />}
            </div>

            {/* Sidebar Area */}
            <div
                className={cn("h-full bg-white relative transition-all duration-75 ease-out", isDragging && "pointer-events-none select-none")}
                style={{ width: `${sidebarWidth}%` }}
            >
                {sidebar}
            </div>
        </div>
    )
}
