import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import api from '../../services/api';
import { ArrowLeft, AlertTriangle, Users, Loader2, CheckCircle, Zap, Thermometer, Clock, Package } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix default Leaflet marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// ─── Types ───
interface Coordinates {
    lat: number;
    lng: number;
}

interface SpoilageResult {
    spoilageRisk: string;
    urgencyLevel: string;
    safeUntil: string;
}

interface MatchedNGO {
    ngoId: string;
    distanceKm: number | null;
    availableCapacity: number;
    maxCapacityKg?: number;
    suitabilityScore?: number;
}

interface AllocationPreview {
    allocations: { ngoId: string; allocatedQuantity: number }[];
    remainingQuantity: number;
    strategy?: string;
}

interface DonationResponse {
    success: boolean;
    donation: any;
    spoilageAssessment: SpoilageResult;
    matchedNGOs: MatchedNGO[];
    allocationPreview: AllocationPreview;
}

const FOOD_TYPES = [
    { value: 'cooked_meal', label: 'Cooked Meal' },
    { value: 'raw_vegetables', label: 'Raw Vegetables' },
    { value: 'raw_fruits', label: 'Raw Fruits' },
    { value: 'packaged_food', label: 'Packaged Food' },
    { value: 'dairy', label: 'Dairy' },
    { value: 'bakery', label: 'Bakery' },
    { value: 'beverages', label: 'Beverages' },
    { value: 'grains', label: 'Grains' },
    { value: 'canned_food', label: 'Canned Food' },
    { value: 'other', label: 'Other' },
];

const TEMP_CONDITIONS = [
    { value: 'ambient', label: '🌡️ Ambient (Room Temp)' },
    { value: 'chilled', label: '❄️ Chilled (Refrigerated)' },
    { value: 'frozen', label: '🧊 Frozen' },
    { value: 'hot', label: '🔥 Hot Holding' },
];

// ─── Map click handler ───
const LocationPicker = ({ onLocationSelect }: { onLocationSelect: (coords: Coordinates) => void }) => {
    useMapEvents({
        click(e) {
            onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
};

// ─── Main Component ───
const CreateDonation = () => {
    const navigate = useNavigate();

    // Form state
    const [foodType, setFoodType] = useState('');
    const [category, setCategory] = useState('');
    const [quantityKg, setQuantityKg] = useState('');
    const [cookedAt, setCookedAt] = useState('');
    const [packagingType, setPackagingType] = useState('Standard');
    const [temperatureCondition, setTemperatureCondition] = useState('ambient');
    const [latestPickupTime, setLatestPickupTime] = useState('');
    const [location, setLocation] = useState<Coordinates | null>(null);

    // Submission state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [submitted, setSubmitted] = useState(false);

    // Results state
    const [spoilageResult, setSpoilageResult] = useState<SpoilageResult | null>(null);
    const [matchedNGOs, setMatchedNGOs] = useState<MatchedNGO[]>([]);
    const [allocationPreview, setAllocationPreview] = useState<AllocationPreview | null>(null);

    // Auto-detect user location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                },
                () => {
                    // Default to a central location if geolocation fails
                    setLocation({ lat: 20.5937, lng: 78.9629 }); // India center
                }
            );
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // ─── Client-side validation ───
        if (!location) {
            setError('Please select a pickup location on the map.');
            return;
        }
        if (!foodType) {
            setError('Please select a food type.');
            return;
        }
        if (!quantityKg || parseFloat(quantityKg) <= 0) {
            setError('Quantity must be greater than 0 kg.');
            return;
        }
        if (!latestPickupTime) {
            setError('Please set a latest pickup time.');
            return;
        }

        // Pickup time must be in the future (at least 30 min from now)
        const pickupDate = new Date(latestPickupTime);
        const minPickupTime = new Date(Date.now() + 30 * 60 * 1000);
        if (pickupDate <= minPickupTime) {
            setError('Latest pickup time must be at least 30 minutes from now.');
            return;
        }

        // CookedAt must be in the past (if provided)
        if (cookedAt) {
            const cookedDate = new Date(cookedAt);
            if (cookedDate > new Date()) {
                setError('Cooked/Prepared time cannot be in the future.');
                return;
            }
        }

        setIsSubmitting(true);

        try {
            const payload = {
                foodType,
                category: category || 'General',
                quantityKg: parseFloat(quantityKg),
                cookedAt: cookedAt ? new Date(cookedAt).toISOString() : null,
                packagingType,
                temperatureCondition,
                latestPickupTime: new Date(latestPickupTime).toISOString(),
                pickupLocation: {
                    type: 'Point',
                    coordinates: [location.lng, location.lat], // GeoJSON: [lng, lat]
                },
            };

            const res = await api.post<DonationResponse>('/donations', payload);

            if (res.data.success) {
                setSpoilageResult(res.data.spoilageAssessment);
                setMatchedNGOs(res.data.matchedNGOs);
                setAllocationPreview(res.data.allocationPreview);
                setSubmitted(true);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create donation. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const riskColors: Record<string, string> = {
        Low: 'text-green-600 bg-green-50 border-green-200',
        Medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
        High: 'text-red-600 bg-red-50 border-red-200',
    };

    const urgencyColors: Record<string, string> = {
        Green: 'text-green-700 bg-green-100',
        Yellow: 'text-yellow-700 bg-yellow-100',
        Red: 'text-red-700 bg-red-100',
    };

    // ─── POST-SUBMIT: Results View ───
    if (submitted && spoilageResult) {
        return (
            <div className="min-h-screen bg-gray-50">
                <nav className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="max-w-4xl mx-auto flex items-center gap-3">
                        <button onClick={() => navigate('/donor-dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <h1 className="text-xl font-bold text-gray-800">Donation Created Successfully</h1>
                    </div>
                </nav>

                <main className="max-w-4xl mx-auto p-6 space-y-6">
                    {/* Success Banner */}
                    <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex items-center gap-4">
                        <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                        <div>
                            <h2 className="font-bold text-green-800">Donation Posted!</h2>
                            <p className="text-sm text-green-700">Your food donation has been created and is now being matched with NGOs in your area.</p>
                        </div>
                    </div>

                    {/* Spoilage Assessment Panel */}
                    <div className={`rounded-xl border p-6 ${riskColors[spoilageResult.spoilageRisk] || 'bg-gray-50 border-gray-200'}`}>
                        <div className="flex items-center gap-3 mb-4">
                            <AlertTriangle className="w-6 h-6" />
                            <h3 className="text-lg font-bold">Spoilage Risk Assessment</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-white/60 rounded-lg p-4">
                                <p className="text-xs font-medium uppercase tracking-wider opacity-70 mb-1">Spoilage Risk</p>
                                <p className="text-2xl font-bold">{spoilageResult.spoilageRisk}</p>
                            </div>
                            <div className="bg-white/60 rounded-lg p-4">
                                <p className="text-xs font-medium uppercase tracking-wider opacity-70 mb-1">Urgency Level</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${urgencyColors[spoilageResult.urgencyLevel] || ''}`}>
                                    {spoilageResult.urgencyLevel}
                                </span>
                            </div>
                            <div className="bg-white/60 rounded-lg p-4">
                                <p className="text-xs font-medium uppercase tracking-wider opacity-70 mb-1">Safe Until</p>
                                <p className="text-sm font-semibold">{new Date(spoilageResult.safeUntil).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Smart NGO Recommendations */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <Users className="w-6 h-6 text-blue-600" />
                            <h3 className="text-lg font-bold text-gray-800">Smart NGO Recommendations</h3>
                        </div>
                        {matchedNGOs.length === 0 ? (
                            <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                <Users className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                <p className="text-gray-500">No matching NGOs found in your area yet.</p>
                                <p className="text-xs text-gray-400 mt-1">NGOs will be notified when they come online.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {matchedNGOs.map((ngo, i) => (
                                    <div key={ngo.ngoId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-100 text-blue-700 font-bold rounded-full flex items-center justify-center text-sm">
                                                #{i + 1}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">NGO {ngo.ngoId.slice(-6).toUpperCase()}</p>
                                                <p className="text-xs text-gray-500">
                                                    {ngo.distanceKm != null ? `${ngo.distanceKm} km away` : 'Distance N/A'}
                                                    {' · '}
                                                    Capacity: {ngo.availableCapacity.toFixed(1)} kg
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            {ngo.suitabilityScore != null && (
                                                <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${ngo.suitabilityScore >= 70 ? 'bg-green-100 text-green-700' :
                                                    ngo.suitabilityScore >= 40 ? 'bg-yellow-100 text-yellow-700' :
                                                        'bg-gray-100 text-gray-600'
                                                    }`}>
                                                    Score: {ngo.suitabilityScore}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Split Allocation Suggestion */}
                    {allocationPreview && allocationPreview.allocations.length > 0 && (
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <Zap className="w-6 h-6 text-orange-500" />
                                <h3 className="text-lg font-bold text-gray-800">Split Allocation Suggestion</h3>
                            </div>
                            <div className="space-y-2">
                                {allocationPreview.allocations.map((alloc) => (
                                    <div key={alloc.ngoId} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                                        <span className="text-sm font-medium text-gray-700">NGO {alloc.ngoId.slice(-6).toUpperCase()}</span>
                                        <span className="text-sm font-bold text-orange-700">{alloc.allocatedQuantity} kg</span>
                                    </div>
                                ))}
                                {allocationPreview.remainingQuantity > 0 && (
                                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                                        <span className="text-sm font-medium text-red-700">Unallocated</span>
                                        <span className="text-sm font-bold text-red-700">{allocationPreview.remainingQuantity} kg</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => navigate('/donor-dashboard')}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium transition-colors"
                        >
                            Back to Dashboard
                        </button>
                        <button
                            onClick={() => {
                                setSubmitted(false);
                                setSpoilageResult(null);
                                setMatchedNGOs([]);
                                setAllocationPreview(null);
                                setFoodType('');
                                setCategory('');
                                setQuantityKg('');
                                setCookedAt('');
                                setLatestPickupTime('');
                            }}
                            className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-lg font-medium transition-colors"
                        >
                            Create Another
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    // ─── FORM VIEW ───
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Nav */}
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                    <button onClick={() => navigate('/donor-dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <h1 className="text-xl font-bold text-gray-800">Create New Donation</h1>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto p-6">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Section 1: Food Details */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <Package className="w-5 h-5 text-green-600" />
                            <h2 className="text-lg font-bold text-gray-800">Food Details</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Food Type *</label>
                                <select
                                    value={foodType}
                                    onChange={(e) => setFoodType(e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                                    required
                                >
                                    <option value="">Select food type...</option>
                                    {FOOD_TYPES.map((ft) => (
                                        <option key={ft.value} value={ft.value}>{ft.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                                <input
                                    type="text"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    placeholder="e.g. Lunch, Snacks, Surplus..."
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantity (kg) *</label>
                                <input
                                    type="number"
                                    value={quantityKg}
                                    onChange={(e) => setQuantityKg(e.target.value)}
                                    placeholder="e.g. 25"
                                    min="0.1"
                                    step="0.1"
                                    required
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Packaging Type</label>
                                <input
                                    type="text"
                                    value={packagingType}
                                    onChange={(e) => setPackagingType(e.target.value)}
                                    placeholder="e.g. Containers, Bags..."
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Time & Temperature */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <Thermometer className="w-5 h-5 text-orange-500" />
                            <h2 className="text-lg font-bold text-gray-800">Time & Temperature</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cooked / Prepared At</label>
                                <input
                                    type="datetime-local"
                                    value={cookedAt}
                                    onChange={(e) => setCookedAt(e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Latest Pickup Time *</label>
                                <input
                                    type="datetime-local"
                                    value={latestPickupTime}
                                    onChange={(e) => setLatestPickupTime(e.target.value)}
                                    required
                                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors text-sm"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Temperature Condition</label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {TEMP_CONDITIONS.map((tc) => (
                                        <button
                                            key={tc.value}
                                            type="button"
                                            onClick={() => setTemperatureCondition(tc.value)}
                                            className={`p-3 rounded-lg border text-sm font-medium transition-all ${temperatureCondition === tc.value
                                                ? 'bg-green-50 border-green-500 text-green-700 ring-2 ring-green-200'
                                                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                                                }`}
                                        >
                                            {tc.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Location Picker */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <Clock className="w-5 h-5 text-blue-600" />
                            <h2 className="text-lg font-bold text-gray-800">Pickup Location</h2>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">Click on the map to set the exact pickup point.</p>

                        {location ? (
                            <>
                                <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height: '350px' }}>
                                    <MapContainer
                                        center={[location.lat, location.lng]}
                                        zoom={13}
                                        style={{ height: '100%', width: '100%' }}
                                        scrollWheelZoom={true}
                                    >
                                        <TileLayer
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        />
                                        <LocationPicker onLocationSelect={setLocation} />
                                        <Marker position={[location.lat, location.lng]} />
                                    </MapContainer>
                                </div>
                                <div className="mt-3 flex items-center gap-4">
                                    <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full font-mono">
                                        📍 {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="h-64 bg-gray-100 rounded-xl flex items-center justify-center">
                                <div className="text-center">
                                    <Loader2 className="w-8 h-8 text-gray-400 mx-auto animate-spin mb-2" />
                                    <p className="text-sm text-gray-500">Detecting your location...</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`w-full py-3.5 rounded-xl font-bold text-white text-lg transition-all ${isSubmitting
                            ? 'bg-green-400 cursor-not-allowed'
                            : 'bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg'
                            }`}
                    >
                        {isSubmitting ? (
                            <span className="flex items-center justify-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Creating Donation...
                            </span>
                        ) : (
                            'Create Donation & Find NGOs'
                        )}
                    </button>
                </form>
            </main>
        </div>
    );
};

export default CreateDonation;
