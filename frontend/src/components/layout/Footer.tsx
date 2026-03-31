import { Lock } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="w-full pb-6 pt-0 px-5 md:px-8 relative z-10">
            <div className="flex items-center justify-center gap-1.5">
                <Lock className="w-3 h-3 text-muted-foreground/40" />
                <p className="text-[11px] text-muted-foreground/40">
                    Seus dados nao sao armazenados.
                </p>
            </div>
        </footer>
    );
}
