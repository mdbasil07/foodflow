import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { ArrowLeft, Inbox, Check, X, Package, Clock } from 'lucide-react';

interface DonationRequest {
    _id: string;
    donationId: {
        _id: string;
        foodType: string;
        quantityKg: number;
        latestPickupTime: string;
        urgencyLevel: string;
    };
    requestedQuantityKg: number;
    acceptedQuantityKg: number;
    status: string;
    createdAt: string;
}

const IncomingRequests = () => {
    const [requests, setRequests] = useState<DonationRequest[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const res = await api.get('/ngo/requests');
                if (res.data.success) {
                    setRequests(res.data.requests);
                }
            } catch (err) {
                console.error('Failed to fetch requests:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const statusColors: Record<string, string> = {
        pending: 'bg-yellow-100 text-yellow-700',
        accepted: 'bg-green-100 text-green-700',
        partial: 'bg-blue-100 text-blue-700',
        declined: 'bg-red-100 text-red-700',
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-5xl mx-auto flex items-center gap-3">
                    <Link to="/ngo-dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <Inbox className="w-5 h-5 text-orange-600" />
                    <h1 className="text-xl font-bold text-gray-800">Incoming Requests</h1>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-6 space-y-4">
                {loading ? (
                    <div className="text-center py-12">
                        <div className="inline-block w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
                        <p className="mt-3 text-gray-500">Loading requests...</p>
                    </div>
                ) : requests.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                        <Inbox className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500">No incoming donation requests yet.</p>
                        <p className="text-xs text-gray-400 mt-1">Requests will appear here when donors match with your profile.</p>
                    </div>
                ) : (
                    requests.map((req) => (
                        <div key={req._id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                        <Package className="w-5 h-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800 capitalize">
                                            {req.donationId?.foodType?.replace(/_/g, ' ') || 'Food Donation'}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Requested: {req.requestedQuantityKg} kg
                                            {req.donationId?.quantityKg && ` of ${req.donationId.quantityKg} kg total`}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${statusColors[req.status] || 'bg-gray-100 text-gray-600'}`}>
                                    {req.status}
                                </span>
                            </div>

                            {req.donationId?.latestPickupTime && (
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
                                    <Clock className="w-3.5 h-3.5" />
                                    Pickup by {new Date(req.donationId.latestPickupTime).toLocaleString()}
                                </div>
                            )}

                            {req.status === 'pending' && (
                                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                                    <button className="flex-1 flex items-center justify-center gap-1.5 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium transition-colors">
                                        <Check className="w-4 h-4" />
                                        Accept
                                    </button>
                                    <button className="flex-1 flex items-center justify-center gap-1.5 bg-white border border-gray-300 hover:bg-red-50 hover:border-red-300 text-gray-700 hover:text-red-600 py-2 rounded-lg text-sm font-medium transition-colors">
                                        <X className="w-4 h-4" />
                                        Decline
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </main>
        </div>
    );
};

export default IncomingRequests;
