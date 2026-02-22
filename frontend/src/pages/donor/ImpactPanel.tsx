import { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import { ArrowLeft, BarChart3, TrendingUp, Heart, Leaf, Award } from 'lucide-react';

interface Donation {
    _id: string;
    foodType: string;
    quantityKg: number;
    status: string;
    createdAt: string;
}

const ImpactPanel = () => {
    const authContext = useContext(AuthContext);
    const [donations, setDonations] = useState<Donation[]>([]);
    const [loading, setLoading] = useState(true);

    if (!authContext) return null;
    const { user } = authContext;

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

    const completedDonations = donations.filter((d) => ['delivered', 'collected'].includes(d.status));
    const totalKg = completedDonations.reduce((sum, d) => sum + d.quantityKg, 0);
    const mealsEstimate = Math.floor(totalKg * 3); // ~3 meals per kg estimate
    const co2Saved = (totalKg * 2.5).toFixed(1); // ~2.5 kg CO2 per kg food waste

    // Food type breakdown
    const foodBreakdown: Record<string, number> = {};
    donations.forEach((d) => {
        foodBreakdown[d.foodType] = (foodBreakdown[d.foodType] || 0) + d.quantityKg;
    });
    const sortedBreakdown = Object.entries(foodBreakdown).sort((a, b) => b[1] - a[1]);
    const maxKg = sortedBreakdown.length > 0 ? sortedBreakdown[0][1] : 1;

    // Monthly trend
    const monthlyData: Record<string, number> = {};
    donations.forEach((d) => {
        const month = new Date(d.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        monthlyData[month] = (monthlyData[month] || 0) + d.quantityKg;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="inline-block w-8 h-8 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-5xl mx-auto flex items-center gap-3">
                    <Link to="/donor-dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    <h1 className="text-xl font-bold text-gray-800">Your Impact</h1>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-6 space-y-6">
                {/* Hero Impact Stats */}
                <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-8 text-white">
                    <h2 className="text-2xl font-bold mb-1">Great work, {user?.name}! 🎉</h2>
                    <p className="text-green-100 text-sm mb-6">Here's the impact you've made by donating food through FoodFlow.</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
                            <TrendingUp className="w-6 h-6 mb-2 text-green-200" />
                            <p className="text-3xl font-bold">{totalKg.toFixed(1)}</p>
                            <p className="text-xs text-green-200">kg Donated</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
                            <Heart className="w-6 h-6 mb-2 text-green-200" />
                            <p className="text-3xl font-bold">{mealsEstimate}</p>
                            <p className="text-xs text-green-200">Meals Provided</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
                            <Leaf className="w-6 h-6 mb-2 text-green-200" />
                            <p className="text-3xl font-bold">{co2Saved}</p>
                            <p className="text-xs text-green-200">kg CO₂ Saved</p>
                        </div>
                        <div className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
                            <Award className="w-6 h-6 mb-2 text-green-200" />
                            <p className="text-3xl font-bold">{donations.length}</p>
                            <p className="text-xs text-green-200">Total Donations</p>
                        </div>
                    </div>
                </div>

                {/* Food Type Breakdown */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Food Type Breakdown</h3>
                    {sortedBreakdown.length === 0 ? (
                        <p className="text-gray-500 text-sm">No donation data yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {sortedBreakdown.map(([type, kg]) => (
                                <div key={type}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium text-gray-700 capitalize">{type.replace(/_/g, ' ')}</span>
                                        <span className="text-gray-500">{kg.toFixed(1)} kg</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-700"
                                            style={{ width: `${(kg / maxKg) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Monthly Trend */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly Trend</h3>
                    {Object.keys(monthlyData).length === 0 ? (
                        <p className="text-gray-500 text-sm">No monthly data yet.</p>
                    ) : (
                        <div className="flex items-end gap-3 h-40">
                            {Object.entries(monthlyData).map(([month, kg]) => {
                                const maxMonthKg = Math.max(...Object.values(monthlyData));
                                const height = maxMonthKg > 0 ? (kg / maxMonthKg) * 100 : 0;
                                return (
                                    <div key={month} className="flex-1 flex flex-col items-center gap-1">
                                        <span className="text-xs text-gray-500 font-medium">{kg.toFixed(0)} kg</span>
                                        <div
                                            className="w-full bg-gradient-to-t from-green-500 to-emerald-400 rounded-t-lg transition-all duration-500"
                                            style={{ height: `${Math.max(height, 5)}%` }}
                                        ></div>
                                        <span className="text-xs text-gray-400">{month}</span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ImpactPanel;
