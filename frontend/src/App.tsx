import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import BackgroundGlow from '@/components/layout/BackgroundGlow';
import IPSection from '@/components/features/IPSection';
import IPContext from '@/components/features/IPContext';

interface GeoData {
    ip: string;
    city?: string;
    region?: string;
    country_name?: string;
    org?: string;
    timezone?: string;
    latitude?: number;
    longitude?: number;
    asn?: string;
    utc_offset?: string;
}

export default function App() {
    const [ip, setIp] = useState<string | null>(null);
    const [geo, setGeo] = useState<GeoData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/ip')
            .then((r) => r.json())
            .then((json: { ip: string }) => {
                setIp(json.ip);
                setLoading(false);
            })
            .catch(() => {
                setIp('IP nao encontrado');
                setLoading(false);
            });

        fetch('/api/geo')
            .then((r) => r.json())
            .then((json: GeoData) => setGeo(json))
            .catch(() => {});
    }, []);

    return (
        <main className="min-h-screen flex flex-col relative">
            <BackgroundGlow />
            <Header />

            <div className="flex-1 flex flex-col items-center px-4 md:px-8 relative z-10 w-full max-w-[1920px] mx-auto pb-8 pt-[12vh] md:pt-[18vh]">
                <IPSection ip={ip} loading={loading} />
                {geo && (
                    <IPContext
                        city={geo.city}
                        region={geo.region}
                        country={geo.country_name}
                        org={geo.org}
                        timezone={geo.timezone}
                        latitude={geo.latitude}
                        longitude={geo.longitude}
                        asn={geo.asn}
                        utcOffset={geo.utc_offset}
                    />
                )}
            </div>

            <Footer />
        </main>
    );
}
