import { useContext, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import {
    LogOut, Settings, Inbox, MapPin, Package,
    TrendingUp, Users, X, CheckCircle, AlertTriangle,
    Clock, Thermometer, ChevronRight, Loader2, Truck
} from 'lucide-react';

interface AvailableDonation {
    _id: string;
    foodType: string;
    quantityKg: number;
    urgencyLevel: string;
    status: string;
    latestPickupTime: string;
    distanceKm?: number;
    hoursRemaining?: number;
    createdAt: string;
    temperatureCondition?: string;
    spoilageRisk?: string;
    category?: string;
    packagingType?: string;
    donor?: { name: string; email: string };
}

interface Toast {
    id: number;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
}

const NGODashboard = () => {
    const authContext = useContext(AuthContext);
    const [donations, setDonations] = useState<AvailableDonation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDonation, setSelectedDonation] = useState<AvailableDonation | null>(null);
    const [acceptQuantity, setAcceptQuantity] = useState<number>(0);
    const [accepting, setAccepting] = useState(false);
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [recentlyAccepted, setRecentlyAccepted] = useState<{ id: string; qty: number; foodType: string }[]>([]);

    if (!authContext) return null;
    const { user, logout } = authContext;

    // ─── Toast System ───
    const showToast = useCallback((type: Toast['type'], title: string, message: string) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, type, title, message }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 5000);
    }, []);

    const dismissToast = (id: number) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    // ─── Fetch Available Donations ───
    const fetchAvailable = async () => {
        setLoading(true);
        try {
            const res = await api.get('/donations/available');
            if (res.data.success) {
                setDonations(res.data.donations);
            }
        } catch (err) {
            console.error('Failed to fetch available donations:', err);
            showToast('error', 'Fetch Failed', 'Could not load available donations.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAvailable();
    }, []);

    // ─── Open Detail Modal ───
    const openDetail = (donation: AvailableDonation) => {
        setSelectedDonation(donation);
        setAcceptQuantity(donation.quantityKg);
    };

    const closeDetail = () => {
        setSelectedDonation(null);
        setAcceptQuantity(0);
        setAccepting(false);
    };

    // ─── Accept Donation ───
    const handleAccept = async () => {
        if (!selectedDonation) return;
        setAccepting(true);

        try {
            const res = await api.post(`/donations/${selectedDonation._id}/accept`, {
                acceptedQuantityKg: acceptQuantity,
            });

            if (res.data.success) {
                const allocatedKg = res.data.allocatedKg || acceptQuantity;
                const foodLabel = selectedDonation.foodType.replace(/_/g, ' ');

                // Track recently accepted
                setRecentlyAccepted(prev => [
                    { id: selectedDonation._id, qty: allocatedKg, foodType: foodLabel },
                    ...prev,
                ].slice(0, 5));

                showToast(
                    'success',
                    'Donation Accepted! 🎉',
                    `You accepted ${allocatedKg}kg of ${foodLabel}. ${res.data.remainingKg > 0 ? `${res.data.remainingKg}kg remaining for other NGOs.` : 'Fully allocated!'}`
                );

                closeDetail();
                fetchAvailable();
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to accept donation. Please try again.';
            showToast('error', 'Accept Failed', msg);
            setAccepting(false);
        }
    };

    // ─── Helpers ───
    const urgencyColors: Record<string, string> = {
        Green: 'bg-green-100 text-green-700 border-green-200',
        Yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        Red: 'bg-red-100 text-red-700 border-red-200',
    };

    const urgencyIcons: Record<string, string> = {
        Green: '🟢',
        Yellow: '🟡',
        Red: '🔴',
    };

    const tempLabels: Record<string, string> = {
        ambient: '🌡️ Ambient',
        chilled: '❄️ Chilled',
        frozen: '🧊 Frozen',
        hot: '🔥 Hot',
    };

    const spoilageColors: Record<string, string> = {
        Low: 'text-green-600',
        Medium: 'text-orange-500',
        High: 'text-red-600',
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* ═══ Toast Notifications ═══ */}
            <div className="fixed top-4 right-4 z-[100] space-y-3 max-w-sm">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`flex items-start gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-sm animate-slide-in
                            ${toast.type === 'success' ? 'bg-green-50 border-green-200' : ''}
                            ${toast.type === 'error' ? 'bg-red-50 border-red-200' : ''}
                            ${toast.type === 'info' ? 'bg-blue-50 border-blue-200' : ''}
                        `}
                    >
                        <div className="mt-0.5">
                            {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
                            {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-600" />}
                            {toast.type === 'info' && <Package className="w-5 h-5 text-blue-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-800">{toast.title}</p>
                            <p className="text-xs text-gray-600 mt-0.5">{toast.message}</p>
                        </div>
                        <button onClick={() => dismissToast(toast.id)} className="text-gray-400 hover:text-gray-600">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* ═══ Nav ═══ */}
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🌍</span>
                        <h1 className="text-xl font-bold">
                            <span className="text-green-600">Food</span>
                            <span className="text-orange-500">Flow</span>
                            <span className="text-gray-400 font-normal ml-2 text-sm">NGO Dashboard</span>
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">Welcome, <strong>{user?.name}</strong></span>
                        <button
                            onClick={logout}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto p-6 space-y-8">
                {/* ═══ Stats ═══ */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Package className="w-5 h-5 text-orange-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Available Now</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{donations.length}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <TrendingUp className="w-5 h-5 text-green-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Total Weight</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">
                            {donations.reduce((s, d) => s + d.quantityKg, 0).toFixed(1)} <span className="text-base font-normal text-gray-400">kg</span>
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-red-100 rounded-lg">
                                <Users className="w-5 h-5 text-red-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Urgent</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">
                            {donations.filter((d) => d.urgencyLevel === 'Red').length}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-emerald-100 rounded-lg">
                                <CheckCircle className="w-5 h-5 text-emerald-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Accepted Today</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{recentlyAccepted.length}</p>
                    </div>
                </div>

                {/* ═══ Quick Actions ═══ */}
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/ngo/pickups"
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all"
                    >
                        <Truck className="w-5 h-5" />
                        My Pickups
                    </Link>
                    <Link
                        to="/ngo/incoming"
                        className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all"
                    >
                        <Inbox className="w-5 h-5" />
                        View Incoming Requests
                    </Link>
                    <Link
                        to="/ngo/capacity"
                        className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-2.5 rounded-lg font-medium transition-all"
                    >
                        <Settings className="w-5 h-5" />
                        Capacity Settings
                    </Link>
                    <Link
                        to="/ngo/planner"
                        className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-2.5 rounded-lg font-medium transition-all"
                    >
                        <MapPin className="w-5 h-5" />
                        Pickup Planner
                    </Link>
                </div>

                {/* ═══ Recently Accepted Banner ═══ */}
                {recentlyAccepted.length > 0 && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                        <h3 className="text-sm font-bold text-green-800 mb-2 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            Recently Accepted
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {recentlyAccepted.map((item, idx) => (
                                <span key={idx} className="inline-flex items-center gap-1.5 bg-white border border-green-200 px-3 py-1.5 rounded-full text-xs font-medium text-green-700">
                                    ✅ {item.qty}kg — <span className="capitalize">{item.foodType}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* ═══ Available Donations ═══ */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-800">Available Donations Near You</h2>
                        <button
                            onClick={fetchAvailable}
                            disabled={loading}
                            className="text-xs text-gray-500 hover:text-orange-600 font-medium transition-colors"
                        >
                            {loading ? 'Refreshing...' : '↻ Refresh'}
                        </button>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="inline-block w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
                            <p className="mt-3 text-gray-500">Searching for donations...</p>
                        </div>
                    ) : donations.length === 0 ? (
                        <div className="p-12 text-center">
                            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">No active donations in your area right now.</p>
                            <p className="text-xs text-gray-400 mt-1">Configure your capacity settings to improve matching.</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {donations.map((d) => (
                                <div key={d._id} className="px-6 py-4 hover:bg-gray-50 transition-colors flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                            <Package className="w-5 h-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800 capitalize">{d.foodType.replace(/_/g, ' ')}</p>
                                            <p className="text-xs text-gray-500">
                                                {d.quantityKg} kg
                                                {d.distanceKm != null && ` · ${d.distanceKm} km away`}
                                                {' · Pickup by '}
                                                {new Date(d.latestPickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                            {d.hoursRemaining !== undefined && (
                                                <p className="text-xs mt-1 font-medium text-gray-700">
                                                    Spoilage Risk: <span className={d.hoursRemaining < 4 ? 'text-red-600 font-bold' : d.hoursRemaining < 12 ? 'text-orange-500' : 'text-green-600'}>
                                                        Safe for {d.hoursRemaining} hours
                                                    </span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${urgencyColors[d.urgencyLevel] || 'bg-gray-100 text-gray-600'}`}>
                                            {urgencyIcons[d.urgencyLevel]} {d.urgencyLevel}
                                        </span>
                                        <button
                                            onClick={() => openDetail(d)}
                                            className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all active:scale-95 group-hover:shadow-md"
                                        >
                                            View & Accept
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* ═══ Detail / Accept Modal ═══ */}
            {selectedDonation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in"
                        onClick={closeDetail}
                    />

                    {/* Modal */}
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-in">
                        {/* Header */}
                        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">Donation Details</h2>
                                <p className="text-xs text-gray-400 mt-0.5">Review before accepting</p>
                            </div>
                            <button
                                onClick={closeDetail}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="px-6 py-5 space-y-5">
                            {/* Urgency Badge */}
                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold border ${urgencyColors[selectedDonation.urgencyLevel]}`}>
                                {urgencyIcons[selectedDonation.urgencyLevel]} Urgency: {selectedDonation.urgencyLevel}
                            </div>

                            {/* Food Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Food Type</p>
                                    <p className="text-base font-bold text-gray-800 capitalize mt-1">
                                        {selectedDonation.foodType.replace(/_/g, ' ')}
                                    </p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider font-medium">Available Quantity</p>
                                    <p className="text-base font-bold text-gray-800 mt-1">
                                        {selectedDonation.quantityKg} kg
                                    </p>
                                </div>
                            </div>

                            {/* More Details */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600">
                                        Pickup by <strong>{new Date(selectedDonation.latestPickupTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</strong>
                                    </span>
                                </div>

                                {selectedDonation.distanceKm != null && (
                                    <div className="flex items-center gap-3 text-sm">
                                        <MapPin className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-600">
                                            <strong>{selectedDonation.distanceKm} km</strong> from your location
                                        </span>
                                    </div>
                                )}

                                {selectedDonation.temperatureCondition && (
                                    <div className="flex items-center gap-3 text-sm">
                                        <Thermometer className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-600">
                                            Storage: <strong>{tempLabels[selectedDonation.temperatureCondition] || selectedDonation.temperatureCondition}</strong>
                                        </span>
                                    </div>
                                )}

                                {selectedDonation.spoilageRisk && (
                                    <div className="flex items-center gap-3 text-sm">
                                        <AlertTriangle className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-600">
                                            Spoilage Risk: <strong className={spoilageColors[selectedDonation.spoilageRisk]}>{selectedDonation.spoilageRisk}</strong>
                                            {selectedDonation.hoursRemaining !== undefined && (
                                                <span className="text-gray-400"> · {selectedDonation.hoursRemaining}h remaining</span>
                                            )}
                                        </span>
                                    </div>
                                )}

                                {selectedDonation.donor && (
                                    <div className="flex items-center gap-3 text-sm">
                                        <Users className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-600">
                                            Donor: <strong>{selectedDonation.donor.name}</strong>
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Quantity Selector */}
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-xl p-5">
                                <label className="block text-sm font-bold text-green-800 mb-3">
                                    How much would you like to accept?
                                </label>
                                <div className="flex items-center gap-4">
                                    <input
                                        type="range"
                                        min={0.1}
                                        max={selectedDonation.quantityKg}
                                        step={0.1}
                                        value={acceptQuantity}
                                        onChange={(e) => setAcceptQuantity(parseFloat(e.target.value))}
                                        className="flex-1 h-2 bg-green-200 rounded-full appearance-none cursor-pointer accent-green-600"
                                    />
                                    <div className="bg-white border border-green-300 rounded-lg px-3 py-1.5 min-w-[80px] text-center">
                                        <span className="text-lg font-bold text-green-700">{acceptQuantity.toFixed(1)}</span>
                                        <span className="text-xs text-green-500 ml-1">kg</span>
                                    </div>
                                </div>
                                <div className="flex justify-between mt-2">
                                    <button
                                        onClick={() => setAcceptQuantity(selectedDonation.quantityKg * 0.5)}
                                        className="text-xs text-green-600 hover:text-green-800 font-medium"
                                    >
                                        Half ({(selectedDonation.quantityKg * 0.5).toFixed(1)}kg)
                                    </button>
                                    <button
                                        onClick={() => setAcceptQuantity(selectedDonation.quantityKg)}
                                        className="text-xs text-green-600 hover:text-green-800 font-medium"
                                    >
                                        Full ({selectedDonation.quantityKg}kg)
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center gap-3 rounded-b-2xl">
                            <button
                                onClick={closeDetail}
                                disabled={accepting}
                                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAccept}
                                disabled={accepting || acceptQuantity <= 0}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-sm transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {accepting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Accepting...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Accept {acceptQuantity.toFixed(1)} kg
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══ Inline Styles for Animations ═══ */}
            <style>{`
                @keyframes slide-in {
                    from { opacity: 0; transform: translateX(100px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scale-in {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-slide-in { animation: slide-in 0.3s ease-out; }
                .animate-fade-in { animation: fade-in 0.2s ease-out; }
                .animate-scale-in { animation: scale-in 0.25s ease-out; }
            `}</style>
        </div>
    );
};

export default NGODashboard;
