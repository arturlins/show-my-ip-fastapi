import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Building2, Clock } from 'lucide-react';

interface IPContextProps {
    city?: string;
    region?: string;
    country?: string;
    org?: string;
    timezone?: string;
    latitude?: number;
    longitude?: number;
    asn?: string;
    utcOffset?: string;
}

export default function IPContext({
    city, region, country, org, timezone,
    latitude, longitude, asn, utcOffset,
}: IPContextProps) {
    const [isTouch, setIsTouch] = useState(true);

    useEffect(() => {
        setIsTouch('ontouchstart' in window);
    }, []);

    const hasData = city || org || timezone;
    if (!hasData) return null;

    const location = [city, region, country].filter(Boolean).join(', ');

    const items = [
        {
            icon: MapPin,
            value: location,
            color: 'text-emerald-400/70',
            tooltip: latitude && longitude
                ? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
                : undefined,
        },
        {
            icon: Building2,
            value: org,
            color: 'text-primary/70',
            tooltip: asn || undefined,
        },
        {
            icon: Clock,
            value: timezone,
            color: 'text-sky-400/70',
            tooltip: utcOffset ? `UTC ${utcOffset}` : undefined,
        },
    ].filter(item => item.value);

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-8 md:mt-10 flex flex-col md:flex-row items-center justify-center gap-3 md:gap-0"
        >
            {items.map((item, i) => (
                <div key={i} className="flex items-center">
                    {i > 0 && (
                        <span className="hidden md:block w-px h-3.5 bg-white/10 mx-4" />
                    )}
                    <div className="group relative flex items-center gap-1.5 text-muted-foreground/60 text-xs md:text-[13px]">
                        <item.icon className={`w-3.5 h-3.5 shrink-0 ${item.color}`} />
                        <span>{item.value}</span>

                        {!isTouch && item.tooltip && (
                            <span className="
                                absolute -top-8 left-1/2 -translate-x-1/2
                                px-2 py-1 rounded-md
                                bg-card border border-border/50
                                text-[10px] text-muted-foreground/80 font-mono whitespace-nowrap
                                opacity-0 group-hover:opacity-100
                                transition-opacity duration-200
                                pointer-events-none
                            ">
                                {item.tooltip}
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </motion.div>
    );
}
