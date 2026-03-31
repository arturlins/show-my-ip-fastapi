import { Radio } from 'lucide-react';

export default function Header() {
    return (
        <header className="w-full py-5 px-5 md:px-8 relative z-10">
            <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center">
                    <Radio className="w-4 h-4 text-primary" />
                </div>
                <span className="text-base font-semibold tracking-tight text-foreground/90">
                    meuip
                </span>
            </div>

            <div
                className="absolute bottom-0 left-0 right-0 h-px"
                style={{
                    background: 'linear-gradient(90deg, transparent, hsl(271 81% 65% / 0.1), transparent)',
                }}
            />
        </header>
    );
}
