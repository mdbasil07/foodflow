import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { ArrowLeft, Heart } from 'lucide-react';

const Login = () => {
    const authContext = useContext(AuthContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoadingUI, setIsLoadingUI] = useState(false);

    const navigate = useNavigate();

    if (!authContext) {
        return null;
    }

    const { login } = authContext;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoadingUI(true);

        try {
            const user = await login(email, password);

            console.log(`[Login] User logged in and returned with role: ${user.role}`);

            if (user.role === 'donor') {
                navigate('/donor-dashboard');
            } else if (user.role === 'ngo') {
                navigate('/ngo-dashboard');
            } else {
                navigate('/');
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || 'Invalid email or password. Please try again.'
            );
        } finally {
            setIsLoadingUI(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-orange-50 py-12 px-4 sm:px-6 lg:px-8 relative">
            {/* Back Button */}
            <Link
                to="/"
                className="absolute top-6 left-6 flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors bg-white px-4 py-2 rounded-full shadow-sm hover:shadow-md"
            >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back to Home</span>
            </Link>

            <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-green-100">
                <div className="flex flex-col items-center">
                    {/* Logo */}
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-green-100 rounded-full">
                            <Heart className="w-8 h-8 text-green-600" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
                            🌍 <span className="text-green-600">Food</span><span className="text-orange-500">Flow</span>
                        </h1>
                    </div>
                    <h2 className="mt-4 text-center text-2xl font-bold text-gray-900">
                        Welcome Back
                    </h2>
                    <p className="text-sm text-gray-500 mt-2">Sign in to continue your impact.</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="email-address" className="block text-sm font-medium text-gray-700 mb-1">
                                Email address
                            </label>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                required
                                className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors sm:text-sm"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="appearance-none block w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors sm:text-sm"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoadingUI}
                            className={`group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-lg text-white ${isLoadingUI ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200`}
                        >
                            {isLoadingUI ? 'Signing in...' : 'Sign in'}
                        </button>
                    </div>
                    <div className="text-center pt-2">
                        <p className="text-sm text-gray-600">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-semibold text-green-600 hover:text-green-500 transition-colors">
                                Create one now
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
