import { useState } from 'react';
import IPDisplay from './IPDisplay';
import ActionPanel from './ActionPanel';

interface IPSectionProps {
    ip: string | null;
    loading: boolean;
}

export default function IPSection({ ip, loading }: IPSectionProps) {
    const [justCopied, setJustCopied] = useState(false);

    const handleCopy = () => {
        setJustCopied(true);
        setTimeout(() => setJustCopied(false), 600);
    };

    return (
        <>
            <IPDisplay ip={ip} loading={loading} justCopied={justCopied} />
            <ActionPanel ip={ip} disabled={loading} onCopy={handleCopy} />
        </>
    );
}
