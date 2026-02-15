import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export default function OAuthCallback() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { setToken } = useAuth(); // You might need to expose setToken or a loginWithToken method

    useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            localStorage.setItem('token', token);
            // Assuming AuthContext automatically picks up the token or we force a reload/state update
            // Ideally AuthContext should listen to storage or have a method
            window.dispatchEvent(new Event("storage")); // Trigger storage event for some listeners
            
            // For now, let's just force reload or assume AuthContext initializes from localStorage
            window.location.href = '/'; 
        } else {
            toast.error("Login failed: No token received");
            navigate('/login');
        }
    }, [searchParams, navigate]);

    return <div className="flex justify-center items-center h-screen">Logging in...</div>;
}
