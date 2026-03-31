import { motion } from 'framer-motion';

export default function BackgroundGlow() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
        >
            <div
                className="absolute -top-20 -left-20 w-[600px] h-[600px] rounded-full opacity-[0.07]"
                style={{
                    background: 'radial-gradient(circle, hsl(220 70% 50%), transparent 65%)',
                }}
            />

            <div
                className="absolute -bottom-40 -right-20 w-[500px] h-[500px] rounded-full opacity-[0.05]"
                style={{
                    background: 'radial-gradient(circle, hsl(330 60% 45%), transparent 65%)',
                }}
            />

            <div
                className="absolute inset-0 opacity-[0.035]"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
                                      linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
                    backgroundSize: '72px 72px',
                }}
            />

            <svg className="absolute inset-0 w-full h-full opacity-[0.025]">
                <filter id="noise">
                    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
                </filter>
                <rect width="100%" height="100%" filter="url(#noise)" />
            </svg>
        </motion.div>
    );
}
