'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useScroll, useTransform, motion, useMotionValueEvent } from 'framer-motion';

const frameCount = 79;
const frames: HTMLImageElement[] = [];

export default function KeyboardScroll() {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [imagesLoaded, setImagesLoaded] = useState(false);
    const [loadProgress, setLoadProgress] = useState(0);

    const { scrollYProgress } = useScroll();

    // Preload Images
    useEffect(() => {
        let loadedCount = 0;
        let isMounted = true;

        const handleLoad = () => {
            if (!isMounted) return;
            loadedCount++;
            setLoadProgress(Math.round((loadedCount / frameCount) * 100));
            if (loadedCount === frameCount) {
                setImagesLoaded(true);
            }
        };

        const loadImages = async () => {
            // Safety timeout: forced load after 10 seconds
            const timeoutId = setTimeout(() => {
                if (isMounted && loadedCount < frameCount) {
                    console.warn("Image loading timed out, forcing display.");
                    setImagesLoaded(true);
                }
            }, 10000);

            for (let i = 0; i < frameCount; i++) {
                const img = new Image();
                img.src = `/frames/frame_${i}.jpg`;
                img.onload = handleLoad;
                img.onerror = () => {
                    console.error(`Failed to load frame_${i}.jpg`);
                    handleLoad(); // Count as loaded to avoid hanging
                };
                frames[i] = img;
            }

            return () => clearTimeout(timeoutId);
        };

        const cleanup = loadImages();

        return () => {
            isMounted = false;
            // cleanup if needed (e.g. clear timeout if we returned it)
        };
    }, []);

    // Canvas Drawing Logic
    const renderFrame = (index: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const img = frames[index];

        if (!canvas || !ctx || !img) return;

        // Handle high-DPI displays
        const dpr = window.devicePixelRatio || 1;
        // Set actual size in memory (scaled to account for extra pixel density)
        if (canvas.width !== window.innerWidth * dpr || canvas.height !== window.innerHeight * dpr) {
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            // Normalize coordinate system to use css pixels.
            // Actually, for drawImage 'contain', easier to just use the full pixel width/height calculations.
            // But context scale can simplify. Let's do manual calc for strict control.
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // "Contain" fit
        const canvasRatio = canvas.width / canvas.height;
        const imgRatio = img.width / img.height;

        let drawWidth, drawHeight;

        if (canvasRatio > imgRatio) {
            drawHeight = canvas.height;
            drawWidth = img.width * (canvas.height / img.height);
        } else {
            drawWidth = canvas.width;
            drawHeight = img.height * (canvas.width / img.width);
        }

        const offsetX = (canvas.width - drawWidth) / 2;
        const offsetY = (canvas.height - drawHeight) / 2;

        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    };

    // React to scroll
    useMotionValueEvent(scrollYProgress, "change", (latest) => {
        if (!imagesLoaded) return;

        const frameIndex = Math.min(
            frameCount - 1,
            Math.floor(latest * (frameCount - 1))
        );

        requestAnimationFrame(() => renderFrame(frameIndex));
    });

    // Initial render when loaded
    useEffect(() => {
        if (imagesLoaded) {
            renderFrame(0);
        }
    }, [imagesLoaded]);


    // Text Overlay Opacities
    // 0% - "Bharath Keyboard."
    const opacity1 = useTransform(scrollYProgress, [0, 0.1, 0.2], [1, 1, 0]);
    const y1 = useTransform(scrollYProgress, [0, 0.2], [0, -20]);

    // 25% - "Built for Precision."
    const opacity2 = useTransform(scrollYProgress, [0.15, 0.25, 0.35], [0, 1, 0]);
    const y2 = useTransform(scrollYProgress, [0.15, 0.35], [20, -20]);

    // 60% - "Layered Engineering"
    const opacity3 = useTransform(scrollYProgress, [0.5, 0.6, 0.7], [0, 1, 0]);
    const y3 = useTransform(scrollYProgress, [0.5, 0.7], [20, -20]);




    if (!imagesLoaded) {
        return (
            <div className="h-screen w-full bg-[#0B0F19] flex flex-col items-center justify-center text-white/50 z-50">
                <div className="w-8 h-8 border-2 border-t-white border-white/20 rounded-full animate-spin mb-4" />
                <p className="text-sm font-light tracking-widest uppercase">Loading Bharath sequence... {loadProgress}%</p>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="relative h-[400vh] bg-[#0B0F19]">

            {/* Sticky Canvas */}
            <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
                <canvas
                    ref={canvasRef}
                    className="w-full h-full object-contain"
                // Start transparent, can fade in if needed, but simple is fine.
                />
            </div>

            {/* Text Overlays - Fixed position or absolute within sticky? */}
            {/* Text needs to be sticky too so it stays on screen while scrolling through the section. 
          Or use `fixed` and toggle visibility with pointer-events-none.
          Since the canvas is sticky, let's put text in a fixed overlay on top of it.
      */}

            <div className="fixed inset-0 pointer-events-none flex flex-col items-center justify-center z-10">
                {/* Section 1: Center */}
                <motion.div style={{ opacity: opacity1, y: y1 }} className="absolute text-center">
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white/90 mb-2">Keyboard.</h1>
                    <p className="text-lg text-white/60 tracking-wide">Engineered clarity.</p>
                </motion.div>

                {/* Watermark Mask - Covers 'veo' in bottom right */}
                <div className="fixed bottom-0 right-0 w-32 h-16 bg-[#0B0F19] z-50 pointer-events-none" />

                {/* Section 2: Left Aligned - About Build */}
                <motion.div style={{ opacity: opacity2, y: y2 }} className="absolute left-8 md:left-24 top-1/2 -translate-y-1/2 max-w-lg">
                    <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-white/90 mb-4">Precision Milled.</h2>
                    <p className="text-lg text-white/60 tracking-wide leading-relaxed">
                        Crafted from a single block of aerospace-grade aluminum.
                        Every curve is CNC-machined to 0.01mm tolerance for a seamless, unibody design.
                    </p>
                </motion.div>

                {/* Section 3: Right Aligned - About Features */}
                <motion.div style={{ opacity: opacity3, y: y3 }} className="absolute right-8 md:right-24 top-1/2 -translate-y-1/2 max-w-lg text-right">
                    <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-white/90 mb-4">Acoustic Perfection.</h2>
                    <p className="text-lg text-white/60 tracking-wide leading-relaxed">
                        Gasket-mounted internals isolate vibrations.
                        Paired with custom linear switches for a deep, satisfying sound signature.
                    </p>
                </motion.div>
            </div>

            {/* Adding Credits to bottom */}
            <div className="absolute bottom-8 left-0 right-0 text-center z-20 pointer-events-none opacity-50">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 mb-1">Created by K.Bharath kumar reddy</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">bkambala@gmail.com • 6304446201</p>
            </div>
        </div>
    );
}
