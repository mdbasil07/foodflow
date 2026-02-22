import { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import { PlusCircle, Package, TrendingUp, Clock, LogOut, BarChart3, Truck } from 'lucide-react';

interface DonationSummary {
    _id: string;
    foodType: string;
    quantityKg: number;
    status: string;
    urgencyLevel: string;
    safeUntil: string;
    createdAt: string;
}

const DonorDashboard = () => {
    const authContext = useContext(AuthContext);
    const [donations, setDonations] = useState<DonationSummary[]>([]);
    const [loading, setLoading] = useState(true);

    if (!authContext) return null;
    const { user, logout } = authContext;

    useEffect(() => {
        const fetchDonations = async () => {
            try {
                const res = await api.get('/donations/mine');
                if (res.data.success) {
                    setDonations(res.data.donations);
                }
            } catch (err) {
                console.error('Failed to fetch donations:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchDonations();
    }, []);

    const activeDonations = donations.filter((d) => !['delivered', 'collected'].includes(d.status));
    const completedDonations = donations.filter((d) => ['delivered', 'collected'].includes(d.status));
    const totalKg = completedDonations.reduce((sum, d) => sum + d.quantityKg, 0);

    const statusColors: Record<string, string> = {
        posted: 'bg-blue-100 text-blue-700',
        accepted: 'bg-yellow-100 text-yellow-700',
        pickup_en_route: 'bg-orange-100 text-orange-700',
        collected: 'bg-green-100 text-green-700',
        delivered: 'bg-emerald-100 text-emerald-700',
    };

    const urgencyColors: Record<string, string> = {
        Green: 'bg-green-500',
        Yellow: 'bg-yellow-500',
        Red: 'bg-red-500',
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Nav */}
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🌍</span>
                        <h1 className="text-xl font-bold">
                            <span className="text-green-600">Food</span>
                            <span className="text-orange-500">Flow</span>
                            <span className="text-gray-400 font-normal ml-2 text-sm">Donor Dashboard</span>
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

            {/* Main Content */}
            <main className="max-w-7xl mx-auto p-6 space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Package className="w-5 h-5 text-green-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Total Donations</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{donations.length}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <TrendingUp className="w-5 h-5 text-blue-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Food Saved</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{totalKg.toFixed(1)} <span className="text-base font-normal text-gray-400">kg</span></p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Clock className="w-5 h-5 text-orange-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Active Pickups</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{activeDonations.length}</p>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <BarChart3 className="w-5 h-5 text-purple-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-500">Completed</span>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{completedDonations.length}</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/donor/create-donation"
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all"
                    >
                        <PlusCircle className="w-5 h-5" />
                        Create New Donation
                    </Link>
                    <Link
                        to="/donor/tracker"
                        className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-2.5 rounded-lg font-medium transition-all"
                    >
                        <Truck className="w-5 h-5" />
                        Track Donations
                    </Link>
                    <Link
                        to="/donor/impact"
                        className="flex items-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-5 py-2.5 rounded-lg font-medium transition-all"
                    >
                        <BarChart3 className="w-5 h-5" />
                        View Impact
                    </Link>
                </div>

                {/* Recent Donations Table */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h2 className="text-lg font-bold text-gray-800">Recent Donations</h2>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="inline-block w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
                            <p className="mt-3 text-gray-500">Loading donations...</p>
                        </div>
                    ) : donations.length === 0 ? (
                        <div className="p-12 text-center">
                            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500 mb-4">You haven't created any donations yet.</p>
                            <Link
                                to="/donor/create-donation"
                                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all"
                            >
                                <PlusCircle className="w-5 h-5" />
                                Create Your First Donation
                            </Link>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Food Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Quantity</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Urgency</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Safe Until</th>
                                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {donations.slice(0, 10).map((d) => (
                                    <tr key={d._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium text-gray-800 capitalize">
                                            {d.foodType.replace(/_/g, ' ')}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">{d.quantityKg} kg</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[d.status] || 'bg-gray-100 text-gray-600'}`}>
                                                {d.status.replace(/_/g, ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="flex items-center gap-2 text-sm text-gray-600">
                                                <span className={`w-2.5 h-2.5 rounded-full ${urgencyColors[d.urgencyLevel] || 'bg-gray-400'}`}></span>
                                                {d.urgencyLevel}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {(() => {
                                                const now = new Date();
                                                const safeTime = new Date(d.safeUntil);
                                                const diffHours = (safeTime.getTime() - now.getTime()) / (1000 * 60 * 60);

                                                if (diffHours <= 0) {
                                                    return <span className="text-sm font-bold text-red-600">Expired</span>;
                                                }
                                                if (diffHours < 24) {
                                                    const hrs = Math.floor(diffHours);
                                                    const mins = Math.floor((diffHours - hrs) * 60);
                                                    return <span className="text-sm font-medium text-orange-600">{hrs}h {mins}m</span>;
                                                }
                                                return <span className="text-sm text-gray-600">{Math.round(diffHours / 24)} days left</span>;
                                            })()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(d.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DonorDashboard;
