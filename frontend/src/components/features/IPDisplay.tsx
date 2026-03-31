import { motion } from 'framer-motion';

interface IPDisplayProps {
    ip: string | null;
    loading: boolean;
    justCopied?: boolean;
}

function IPText({ ip }: { ip: string }) {
    const parts = ip.split('.');

    return (
        <>
            {parts.map((octet, i) => (
                <span key={i}>
                    <span>{octet}</span>
                    {i < parts.length - 1 && (
                        <span className="opacity-40">.</span>
                    )}
                </span>
            ))}
        </>
    );
}

export default function IPDisplay({ ip, loading, justCopied }: IPDisplayProps) {
    const isIPv4 = ip && /^\d+\.\d+\.\d+\.\d+$/.test(ip);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center space-y-5"
            aria-live="polite"
        >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] md:w-[1200px] h-[400px] md:h-[700px] rounded-full opacity-[0.06] gpu-layer"
                    style={{ background: 'radial-gradient(ellipse at center, hsl(271 81% 55%), transparent 60%)' }}
                />
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] md:w-[900px] h-[280px] md:h-[500px] rounded-full opacity-[0.12] gpu-layer"
                    style={{ background: 'radial-gradient(ellipse at center, hsl(271 81% 60%), transparent 55%)' }}
                />
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] md:w-[500px] h-[180px] md:h-[300px] rounded-full glow-breathe gpu-layer"
                    style={{ background: 'radial-gradient(ellipse at center, hsl(271 81% 65%), transparent 50%)' }}
                />
            </div>

            <div className="relative flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <p className="text-xs text-muted-foreground/50 font-medium tracking-wide">
                    IPv4
                </p>
            </div>

            <div className="relative min-h-[1em] flex items-center justify-center">
                {loading ? (
                    <div className="flex gap-1.5 items-center">
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/30 animate-bounce" />
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/30 animate-bounce [animation-delay:100ms]" />
                        <div className="w-2 h-2 rounded-full bg-muted-foreground/30 animate-bounce [animation-delay:200ms]" />
                    </div>
                ) : (
                    <motion.h2
                        key={ip}
                        initial={{ scale: 0.92, opacity: 0, filter: 'blur(12px)' }}
                        animate={{
                            scale: 1,
                            opacity: justCopied ? [1, 0.5, 1] : 1,
                            filter: 'blur(0px)',
                        }}
                        transition={{
                            duration: justCopied ? 0.4 : 0.7,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="text-[clamp(2rem,8vw,6rem)] font-bold tracking-tighter text-white font-mono ip-glow"
                        style={{ letterSpacing: '-0.03em' }}
                    >
                        {isIPv4 ? <IPText ip={ip} /> : (ip || 'Desconhecido')}
                    </motion.h2>
                )}
            </div>
        </motion.div>
    );
}
