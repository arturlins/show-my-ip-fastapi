import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check } from 'lucide-react';

interface ActionPanelProps {
    ip: string | null;
    disabled: boolean;
    onCopy?: () => void;
}

export default function ActionPanel({ ip, disabled, onCopy }: ActionPanelProps) {
    const [copied, setCopied] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const [isMac, setIsMac] = useState(false);
    const [isTouch, setIsTouch] = useState(false);

    useEffect(() => {
        setIsMac(navigator.platform.toUpperCase().includes('MAC'));
        setIsTouch('ontouchstart' in window);
    }, []);

    const handleCopy = async () => {
        if (!ip) return;

        try {
            await navigator.clipboard.writeText(ip);
            setCopied(true);
            onCopy?.();
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy IP', err);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 flex flex-col items-center gap-2 w-full px-4 md:px-0"
        >
            <div className="relative w-full md:w-auto">
                <AnimatePresence>
                    {isHovered && !copied && (
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="absolute -inset-[1px] rounded-xl overflow-hidden"
                        >
                            <motion.span
                                animate={{ rotate: 360 }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                                className="absolute inset-[-100%] block gpu-layer"
                                style={{
                                    background: 'conic-gradient(from 0deg, transparent, hsl(271 81% 65% / 0.5), transparent, hsl(271 81% 65% / 0.3), transparent)',
                                }}
                            />
                            <span className="absolute inset-[1px] rounded-[11px] bg-background" />
                        </motion.span>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {copied && (
                        <motion.span
                            initial={{ scale: 0, opacity: 0.4 }}
                            animate={{ scale: 2.5, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            className="absolute inset-0 rounded-xl bg-emerald-400/20 pointer-events-none"
                        />
                    )}
                </AnimatePresence>

                <button
                    onClick={handleCopy}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    disabled={disabled || !ip}
                    aria-label={copied ? 'IP copiado' : 'Copiar endereco IP'}
                    className={`
                        relative z-10 w-full md:w-auto px-7 py-3.5 rounded-xl text-sm font-medium
                        transition-all duration-200
                        flex items-center justify-center gap-2.5
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background
                        disabled:opacity-40 disabled:cursor-not-allowed
                        ${copied
                            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
                            : 'bg-white/[0.06] border border-primary/25 text-foreground/80 hover:text-foreground hover:bg-primary/15 hover:border-primary/40'
                        }
                    `}
                >
                    <AnimatePresence mode="wait">
                        {copied ? (
                            <motion.span
                                key="check"
                                initial={{ scale: 0, rotate: -90 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0, rotate: 90 }}
                                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <Check className="w-4 h-4" />
                            </motion.span>
                        ) : (
                            <motion.span
                                key="copy"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ duration: 0.15 }}
                            >
                                <Copy className="w-4 h-4" />
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <span>{copied ? 'Copiado' : 'Copiar IP'}</span>
                </button>
            </div>

            {!isTouch && (
                <div className="relative h-0">
                    <AnimatePresence>
                        {isHovered && !copied && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="absolute left-1/2 -translate-x-1/2 top-1.5 text-[10px] text-muted-foreground/30 font-mono"
                            >
                                {isMac ? '\u2318C' : 'Ctrl+C'}
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </motion.div>
    );
}
