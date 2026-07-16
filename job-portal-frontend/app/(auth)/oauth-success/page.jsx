'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'react-hot-toast';

function OAuthCallbackContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            localStorage.setItem('token', token);
            window.dispatchEvent(new Event("storage"));
            window.location.href = '/'; 
        } else {
            toast.error("Login failed: No token received");
            router.push('/login');
        }
    }, [searchParams, router]);

    return <div className="flex justify-center items-center h-[50vh] text-lg font-semibold text-white">Logging in...</div>;
}

export default function OAuthCallback() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-[50vh] text-white">Loading...</div>}>
            <OAuthCallbackContent />
        </Suspense>
    );
}
