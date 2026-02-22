import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Clock, Package, Navigation } from 'lucide-react';

interface AvailableDonation {
    _id: string;
    foodType: string;
    quantityKg: number;
    urgencyLevel: string;
    latestPickupTime: string;
    distanceKm?: number;
    pickupLocation?: {
        coordinates: [number, number];
    };
}

const PickupPlanner = () => {
    const [donations, setDonations] = useState<AvailableDonation[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        const fetchDonations = async () => {
            try {
                const res = await api.get('/donations/available');
                if (res.data.success) {
                    setDonations(res.data.donations);
                }
            } catch (err) {
                console.error('Failed to fetch:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDonations();
    }, []);

    const toggleSelect = (id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const selectedDonations = donations.filter((d) => selectedIds.has(d._id));
    const totalKg = selectedDonations.reduce((s, d) => s + d.quantityKg, 0);

    const urgencyColors: Record<string, string> = {
        Green: 'border-l-green-500',
        Yellow: 'border-l-yellow-500',
        Red: 'border-l-red-500',
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-5xl mx-auto flex items-center gap-3">
                    <Link to="/ngo-dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <Navigation className="w-5 h-5 text-blue-600" />
                    <h1 className="text-xl font-bold text-gray-800">Pickup Planner</h1>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-6 space-y-6">
                {/* Selection Summary */}
                {selectedIds.size > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
                        <div>
                            <p className="font-bold text-blue-800">{selectedIds.size} pickup(s) selected</p>
                            <p className="text-sm text-blue-600">Total: {totalKg.toFixed(1)} kg</p>
                        </div>
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium text-sm transition-colors">
                            Plan Route
                        </button>
                    </div>
                )}

                <p className="text-sm text-gray-500">Select donations to add to your pickup route. Prioritize urgent items first.</p>

                {/* Donation List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        <p className="mt-3 text-gray-500">Loading pickups...</p>
                    </div>
                ) : donations.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                        <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No pickups available right now.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {donations.map((d) => (
                            <button
                                key={d._id}
                                onClick={() => toggleSelect(d._id)}
                                className={`w-full text-left bg-white rounded-xl border-l-4 border border-gray-100 shadow-sm p-4 hover:shadow-md transition-all ${urgencyColors[d.urgencyLevel] || 'border-l-gray-300'
                                    } ${selectedIds.has(d._id) ? 'ring-2 ring-blue-400 border-blue-200' : ''}`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${selectedIds.has(d._id) ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                                            }`}>
                                            {selectedIds.has(d._id) && (
                                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800 capitalize">{d.foodType.replace(/_/g, ' ')}</p>
                                            <p className="text-xs text-gray-500">
                                                {d.quantityKg} kg
                                                {d.distanceKm != null && ` · ${d.distanceKm} km`}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${d.urgencyLevel === 'Red' ? 'bg-red-100 text-red-700' :
                                            d.urgencyLevel === 'Yellow' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-green-100 text-green-700'
                                            }`}>
                                            {d.urgencyLevel}
                                        </span>
                                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1 justify-end">
                                            <Clock className="w-3 h-3" />
                                            {new Date(d.latestPickupTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default PickupPlanner;
