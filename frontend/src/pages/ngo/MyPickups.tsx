import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
    ArrowLeft, Truck, Package, Clock, CheckCircle, MapPin,
    AlertTriangle, X, Loader2, ChevronRight, Box
} from 'lucide-react';

interface AcceptedDonation {
    _id: string;
    foodType: string;
    quantityKg: number;
    status: string;
    urgencyLevel: string;
    latestPickupTime: string;
    createdAt: string;
    updatedAt: string;
    temperatureCondition?: string;
    spoilageRisk?: string;
    myAllocatedKg: number;
    myAllocationStatus: string;
    donor?: { _id: string; name: string; email: string };
    pickupLocation?: { coordinates: [number, number] };
}

interface Toast {
    id: number;
    type: 'success' | 'error';
    title: string;
    message: string;
}

const STATUS_FLOW = ['accepted', 'pickup_en_route', 'collected', 'delivered'] as const;

const STATUS_CONFIG: Record<string, {
    label: string;
    icon: string;
    color: string;
    bgColor: string;
    borderColor: string;
    nextAction?: string;
    nextStatus?: string;
    actionColor?: string;
}> = {
    accepted: {
        label: 'Accepted',
        icon: '✅',
        color: 'text-blue-700',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        nextAction: '🚛 Start Pickup',
        nextStatus: 'pickup_en_route',
        actionColor: 'bg-blue-600 hover:bg-blue-700',
    },
    pickup_en_route: {
        label: 'Pickup En Route',
        icon: '🚛',
        color: 'text-orange-700',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        nextAction: '📦 Mark Collected',
        nextStatus: 'collected',
        actionColor: 'bg-orange-600 hover:bg-orange-700',
    },
    collected: {
        label: 'Collected',
        icon: '📦',
        color: 'text-purple-700',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200',
        nextAction: '🎉 Mark Delivered',
        nextStatus: 'delivered',
        actionColor: 'bg-green-600 hover:bg-green-700',
    },
    delivered: {
        label: 'Delivered',
        icon: '🎉',
        color: 'text-green-700',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
    },
};

const MyPickups = () => {
    const [donations, setDonations] = useState<AcceptedDonation[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [toasts, setToasts] = useState<Toast[]>([]);
    const [confirmModal, setConfirmModal] = useState<{
        donation: AcceptedDonation;
        nextStatus: string;
        nextAction: string;
    } | null>(null);

    // ─── Toast System ───
    const showToast = useCallback((type: Toast['type'], title: string, message: string) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, type, title, message }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
    }, []);

    // ─── Fetch Accepted Donations ───
    const fetchAccepted = async () => {
        try {
            const res = await api.get('/donations/accepted');
            if (res.data.success) {
                setDonations(res.data.donations);
            }
        } catch (err) {
            console.error('Failed to fetch accepted donations:', err);
            showToast('error', 'Fetch Failed', 'Could not load your accepted donations.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccepted();
    }, []);

    // ─── Advance Status ───
    const handleAdvanceStatus = async () => {
        if (!confirmModal) return;
        const { donation, nextStatus } = confirmModal;
        setUpdatingId(donation._id);
        setConfirmModal(null);

        try {
            const res = await api.patch(`/donations/${donation._id}/status`, {
                status: nextStatus,
            });

            if (res.data.success) {
                const config = STATUS_CONFIG[nextStatus];
                showToast(
                    'success',
                    `${config?.icon} ${config?.label}!`,
                    `${donation.foodType.replace(/_/g, ' ')} (${donation.myAllocatedKg}kg) — ${res.data.message}`
                );
                fetchAccepted();
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to update status.';
            showToast('error', 'Update Failed', msg);
        } finally {
            setUpdatingId(null);
        }
    };

    // ─── Filtering ───
    const filteredDonations = filter === 'all'
        ? donations
        : donations.filter(d => d.status === filter);

    // ─── Stats ───
    const stats = {
        total: donations.length,
        active: donations.filter(d => ['accepted', 'pickup_en_route'].includes(d.status)).length,
        collected: donations.filter(d => d.status === 'collected').length,
        delivered: donations.filter(d => d.status === 'delivered').length,
        totalKg: donations.reduce((s, d) => s + d.myAllocatedKg, 0),
    };

    // ─── Progress ───
    const getProgress = (status: string) => {
        const idx = STATUS_FLOW.indexOf(status as typeof STATUS_FLOW[number]);
        return ((idx + 1) / STATUS_FLOW.length) * 100;
    };

    const urgencyColors: Record<string, string> = {
        Green: 'bg-green-100 text-green-700',
        Yellow: 'bg-yellow-100 text-yellow-700',
        Red: 'bg-red-100 text-red-700',
    };

    const tempLabels: Record<string, string> = {
        ambient: '🌡️ Room Temp',
        chilled: '❄️ Chilled',
        frozen: '🧊 Frozen',
        hot: '🔥 Hot',
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* ═══ Toasts ═══ */}
            <div className="fixed top-4 right-4 z-[100] space-y-3 max-w-sm">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className={`flex items-start gap-3 p-4 rounded-xl shadow-lg border animate-slide-in
                            ${toast.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}
                        `}
                    >
                        <div className="mt-0.5">
                            {toast.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-600" /> : <AlertTriangle className="w-5 h-5 text-red-600" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-800">{toast.title}</p>
                            <p className="text-xs text-gray-600 mt-0.5">{toast.message}</p>
                        </div>
                        <button onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))} className="text-gray-400 hover:text-gray-600">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>

            {/* ═══ Nav ═══ */}
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-6xl mx-auto flex items-center gap-3">
                    <Link to="/ngo-dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <Truck className="w-5 h-5 text-green-600" />
                    <h1 className="text-xl font-bold text-gray-800">My Pickups</h1>
                    <span className="text-sm text-gray-400 ml-1">Manage your accepted donations</span>
                </div>
            </nav>

            <main className="max-w-6xl mx-auto p-6 space-y-6">
                {/* ═══ Stats Row ═══ */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm text-center">
                        <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                        <p className="text-xs text-gray-500 mt-1">Total</p>
                    </div>
                    <div className="bg-blue-50 rounded-xl border border-blue-100 p-4 shadow-sm text-center">
                        <p className="text-2xl font-bold text-blue-700">{stats.active}</p>
                        <p className="text-xs text-blue-500 mt-1">Active</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl border border-purple-100 p-4 shadow-sm text-center">
                        <p className="text-2xl font-bold text-purple-700">{stats.collected}</p>
                        <p className="text-xs text-purple-500 mt-1">Collected</p>
                    </div>
                    <div className="bg-green-50 rounded-xl border border-green-100 p-4 shadow-sm text-center">
                        <p className="text-2xl font-bold text-green-700">{stats.delivered}</p>
                        <p className="text-xs text-green-500 mt-1">Delivered</p>
                    </div>
                    <div className="bg-orange-50 rounded-xl border border-orange-100 p-4 shadow-sm text-center">
                        <p className="text-2xl font-bold text-orange-700">{stats.totalKg.toFixed(1)}</p>
                        <p className="text-xs text-orange-500 mt-1">Total kg</p>
                    </div>
                </div>

                {/* ═══ Filters ═══ */}
                <div className="flex flex-wrap gap-2">
                    {['all', ...STATUS_FLOW].map(s => {
                        const config = STATUS_CONFIG[s];
                        const count = s === 'all' ? donations.length : donations.filter(d => d.status === s).length;
                        return (
                            <button
                                key={s}
                                onClick={() => setFilter(s)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2
                                    ${filter === s
                                        ? 'bg-gray-800 text-white shadow-sm'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-400'
                                    }`}
                            >
                                {config?.icon || '📋'} {s === 'all' ? 'All' : config?.label}
                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === s ? 'bg-white/20' : 'bg-gray-100'}`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* ═══ Donation Cards ═══ */}
                {loading ? (
                    <div className="text-center py-16">
                        <div className="inline-block w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
                        <p className="mt-3 text-gray-500">Loading your pickups...</p>
                    </div>
                ) : filteredDonations.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                        <Box className="w-14 h-14 text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-500 font-medium">
                            {filter === 'all' ? 'No accepted donations yet.' : `No donations with status "${STATUS_CONFIG[filter]?.label}".`}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">Accept donations from the dashboard to see them here.</p>
                        <Link to="/ngo-dashboard" className="inline-flex items-center gap-2 mt-4 px-5 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                            <Package className="w-4 h-4" /> Browse Available Donations
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredDonations.map(d => {
                            const config = STATUS_CONFIG[d.status] || STATUS_CONFIG.accepted;
                            const isUpdating = updatingId === d._id;
                            const hoursLeft = (new Date(d.latestPickupTime).getTime() - Date.now()) / (1000 * 60 * 60);
                            const isOverdue = hoursLeft <= 0;
                            const isUrgent = hoursLeft > 0 && hoursLeft <= 2;

                            return (
                                <div
                                    key={d._id}
                                    className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all hover:shadow-md ${config.borderColor}`}
                                >
                                    {/* Card Header */}
                                    <div className="px-5 py-4 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${config.bgColor}`}>
                                                {config.icon}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-bold text-gray-800 capitalize">
                                                        {d.foodType.replace(/_/g, ' ')}
                                                    </h3>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${urgencyColors[d.urgencyLevel]}`}>
                                                        {d.urgencyLevel}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                                    <span className="font-medium text-gray-700">{d.myAllocatedKg} kg</span>
                                                    <span>·</span>
                                                    {d.donor && <span>From {d.donor.name}</span>}
                                                    {d.temperatureCondition && (
                                                        <>
                                                            <span>·</span>
                                                            <span>{tempLabels[d.temperatureCondition] || d.temperatureCondition}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status Badge */}
                                        <div className={`px-3 py-1.5 rounded-lg text-xs font-bold ${config.bgColor} ${config.color} border ${config.borderColor}`}>
                                            {config.icon} {config.label}
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="px-5 pb-1">
                                        <div className="flex justify-between text-[10px] text-gray-400 mb-1 px-1">
                                            {STATUS_FLOW.map(s => (
                                                <span key={s} className={d.status === s ? 'text-gray-800 font-bold' : ''}>
                                                    {STATUS_CONFIG[s].icon}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-blue-400 via-purple-500 to-green-500"
                                                style={{ width: `${getProgress(d.status)}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Details + Actions */}
                                    <div className="px-5 py-3 flex items-center justify-between border-t border-gray-50 mt-2">
                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-bold' : isUrgent ? 'text-orange-600 font-bold' : ''}`}>
                                                <Clock className="w-3.5 h-3.5" />
                                                {isOverdue
                                                    ? 'Pickup overdue!'
                                                    : `Pickup by ${new Date(d.latestPickupTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}`
                                                }
                                            </span>
                                            {d.pickupLocation?.coordinates && (
                                                <a
                                                    href={`https://maps.google.com/?q=${d.pickupLocation.coordinates[1]},${d.pickupLocation.coordinates[0]}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium"
                                                >
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    View on Map
                                                </a>
                                            )}
                                        </div>

                                        {/* Action Button */}
                                        {config.nextAction && config.nextStatus && (
                                            <button
                                                onClick={() => setConfirmModal({
                                                    donation: d,
                                                    nextStatus: config.nextStatus!,
                                                    nextAction: config.nextAction!,
                                                })}
                                                disabled={isUpdating}
                                                className={`flex items-center gap-2 px-4 py-2 text-white rounded-lg text-sm font-bold shadow-sm transition-all active:scale-[0.97] disabled:opacity-50 ${config.actionColor}`}
                                            >
                                                {isUpdating ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Updating...
                                                    </>
                                                ) : (
                                                    <>
                                                        {config.nextAction}
                                                        <ChevronRight className="w-4 h-4" />
                                                    </>
                                                )}
                                            </button>
                                        )}

                                        {d.status === 'delivered' && (
                                            <span className="flex items-center gap-1.5 text-green-600 text-sm font-bold">
                                                <CheckCircle className="w-4 h-4" />
                                                Complete
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* ═══ Confirmation Modal ═══ */}
            {confirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setConfirmModal(null)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Confirm Status Update</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Are you sure you want to update
                            <strong className="capitalize text-gray-800"> {confirmModal.donation.foodType.replace(/_/g, ' ')} </strong>
                            ({confirmModal.donation.myAllocatedKg}kg) to
                            <strong className="text-gray-800"> {STATUS_CONFIG[confirmModal.nextStatus]?.label}</strong>?
                        </p>

                        {confirmModal.nextStatus === 'delivered' && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-xs text-green-700">
                                <strong>🎉 Final step!</strong> Marking as delivered will free up {confirmModal.donation.myAllocatedKg}kg of your capacity.
                            </div>
                        )}

                        {confirmModal.nextStatus === 'pickup_en_route' && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4 text-xs text-blue-700">
                                <strong>🚛 On your way!</strong> The donor will be notified that pickup is en route.
                            </div>
                        )}

                        <div className="flex gap-3 mt-2">
                            <button
                                onClick={() => setConfirmModal(null)}
                                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAdvanceStatus}
                                className={`flex-1 px-4 py-3 text-white rounded-xl font-bold transition-all active:scale-[0.98] ${STATUS_CONFIG[confirmModal.nextStatus]?.actionColor || 'bg-green-600 hover:bg-green-700'}`}
                            >
                                {confirmModal.nextAction}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══ Animations ═══ */}
            <style>{`
                @keyframes slide-in {
                    from { opacity: 0; transform: translateX(100px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes scale-in {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
                .animate-slide-in { animation: slide-in 0.3s ease-out; }
                .animate-scale-in { animation: scale-in 0.25s ease-out; }
            `}</style>
        </div>
    );
};

export default MyPickups;
