import { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import { ArrowLeft, Truck, Package, Clock, CheckCircle, MapPin } from 'lucide-react';

interface Donation {
    _id: string;
    foodType: string;
    quantityKg: number;
    status: string;
    urgencyLevel: string;
    createdAt: string;
    latestPickupTime: string;
    assignedNGOs: { _id: string; name: string; email: string }[];
}

const DonationTracker = () => {
    const authContext = useContext(AuthContext);
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    if (!authContext) return null;

    useEffect(() => {
        const fetchDonations = async () => {
            try {
                const res = await api.get('/donations/mine');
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

    const filteredDonations = filter === 'all'
        ? donations
        : donations.filter((d) => d.status === filter);

    const statusSteps = ['posted', 'accepted', 'pickup_en_route', 'collected', 'delivered'];

    const getStatusProgress = (status: string) => {
        const index = statusSteps.indexOf(status);
        return ((index + 1) / statusSteps.length) * 100;
    };

    const statusLabels: Record<string, string> = {
        posted: 'Posted',
        accepted: 'Accepted',
        pickup_en_route: 'Pickup En Route',
        collected: 'Collected',
        delivered: 'Delivered',
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-5xl mx-auto flex items-center gap-3">
                    <Link to="/donor-dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <Truck className="w-5 h-5 text-green-600" />
                    <h1 className="text-xl font-bold text-gray-800">Donation Tracker</h1>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-6 space-y-6">
                {/* Filters */}
                <div className="flex flex-wrap gap-2">
                    {['all', ...statusSteps].map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === s
                                    ? 'bg-green-600 text-white shadow-sm'
                                    : 'bg-white text-gray-600 border border-gray-200 hover:border-green-300'
                                }`}
                        >
                            {s === 'all' ? 'All' : statusLabels[s] || s}
                        </button>
                    ))}
                </div>

                {/* Donation Cards */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
                        <p className="mt-3 text-gray-500">Loading...</p>
                    </div>
                ) : filteredDonations.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                        <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No donations found with this filter.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredDonations.map((d) => (
                            <div key={d._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-bold text-gray-800 capitalize">{d.foodType.replace(/_/g, ' ')}</h3>
                                        <p className="text-sm text-gray-500">{d.quantityKg} kg · Created {new Date(d.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${d.urgencyLevel === 'Red' ? 'bg-red-100 text-red-700' :
                                            d.urgencyLevel === 'Yellow' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-green-100 text-green-700'
                                        }`}>
                                        {d.urgencyLevel}
                                    </span>
                                </div>

                                {/* Progress bar */}
                                <div className="mb-3">
                                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                                        <span>Posted</span>
                                        <span>Delivered</span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-500"
                                            style={{ width: `${getStatusProgress(d.status)}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1 font-medium">{statusLabels[d.status] || d.status}</p>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        Pickup by {new Date(d.latestPickupTime).toLocaleString()}
                                    </span>
                                    {d.assignedNGOs && d.assignedNGOs.length > 0 && (
                                        <span className="flex items-center gap-1">
                                            <MapPin className="w-3.5 h-3.5" />
                                            {d.assignedNGOs.length} NGO(s) assigned
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default DonationTracker;
