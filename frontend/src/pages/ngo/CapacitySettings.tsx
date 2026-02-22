import { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../services/api';
import { ArrowLeft, Save, Loader2, ToggleLeft, ToggleRight, Clock, MapPin, Utensils, Weight } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default Leaflet marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface Coordinates {
    lat: number;
    lng: number;
}

const LocationPicker = ({ onLocationSelect }: { onLocationSelect: (coords: Coordinates) => void }) => {
    useMapEvents({
        click(e) {
            onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
};
const FOOD_TYPE_OPTIONS = [
    'cooked_meal', 'raw_vegetables', 'raw_fruits', 'packaged_food',
    'dairy', 'bakery', 'beverages', 'grains', 'canned_food', 'other',
];

const CapacitySettings = () => {
    const authContext = useContext(AuthContext);
    if (!authContext) return null;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');

    // Profile fields
    const [acceptingNow, setAcceptingNow] = useState(true);
    const [maxCapacityKg, setMaxCapacityKg] = useState('100');
    const [mealsNeededToday, setMealsNeededToday] = useState('0');
    const [acceptedFoodTypes, setAcceptedFoodTypes] = useState<string[]>([]);
    const [serviceRadiusKm, setServiceRadiusKm] = useState(10);
    const [startTime, setStartTime] = useState('08:00');
    const [endTime, setEndTime] = useState('20:00');
    const [location, setLocation] = useState<Coordinates | null>(null);

    // Auto-detect user location if not set
    useEffect(() => {
        if (!location && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => setLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
                () => setLocation({ lat: 20.5937, lng: 78.9629 }) // Default to a central point if denied
            );
        }
    }, [location]);

    // Load existing profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('/ngo/profile');
                if (res.data.success && res.data.profile) {
                    const p = res.data.profile;
                    setAcceptingNow(p.acceptingNow ?? true);
                    setMaxCapacityKg(String(p.maxCapacityKg ?? 100));
                    setMealsNeededToday(String(p.mealsNeededToday ?? 0));
                    setAcceptedFoodTypes(p.acceptedFoodTypes ?? []);
                    setServiceRadiusKm(p.serviceRadiusKm ?? 10);
                    setStartTime(p.operatingHours?.startTime ?? '08:00');
                    setEndTime(p.operatingHours?.endTime ?? '20:00');
                    if (p.geoLocation?.coordinates) {
                        setLocation({
                            lng: p.geoLocation.coordinates[0],
                            lat: p.geoLocation.coordinates[1],
                        });
                    }
                }
            } catch (err: any) {
                // Profile doesn't exist yet — that's fine, use defaults
                if (err.response?.status !== 404) {
                    console.error('Failed to load profile:', err);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const toggleFoodType = (type: string) => {
        setAcceptedFoodTypes((prev) =>
            prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
        );
        setSaved(false);
    };

    const handleSave = async () => {
        setError('');
        setSaving(true);
        setSaved(false);

        try {
            const payload = {
                acceptingNow,
                maxCapacityKg: parseFloat(maxCapacityKg) || 0,
                mealsNeededToday: parseInt(mealsNeededToday) || 0,
                acceptedFoodTypes,
                serviceRadiusKm,
                operatingHours: { startTime, endTime },
                ...(location ? { geoLocation: { coordinates: [location.lng, location.lat] } } : {}),
            };

            await api.put('/ngo/profile', payload);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save settings.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="inline-block w-8 h-8 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="max-w-3xl mx-auto flex items-center gap-3">
                    <Link to="/ngo-dashboard" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </Link>
                    <h1 className="text-xl font-bold text-gray-800">Capacity Settings</h1>
                </div>
            </nav>

            <main className="max-w-3xl mx-auto p-6 space-y-6">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>
                )}
                {saved && (
                    <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        Settings saved successfully!
                    </div>
                )}

                {/* Accepting Toggle */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-gray-800">Accepting Donations</h3>
                            <p className="text-sm text-gray-500 mt-0.5">Toggle whether your organization is currently accepting food donations.</p>
                        </div>
                        <button
                            onClick={() => { setAcceptingNow(!acceptingNow); setSaved(false); }}
                            className="transition-transform active:scale-95"
                        >
                            {acceptingNow ? (
                                <ToggleRight className="w-12 h-12 text-green-600" />
                            ) : (
                                <ToggleLeft className="w-12 h-12 text-gray-400" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Capacity & Meals */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <Weight className="w-5 h-5 text-orange-500" />
                        <h3 className="font-bold text-gray-800">Capacity & Demand</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Max Capacity (kg)</label>
                            <input
                                type="number"
                                value={maxCapacityKg}
                                onChange={(e) => { setMaxCapacityKg(e.target.value); setSaved(false); }}
                                min="0"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Meals Needed Today</label>
                            <input
                                type="number"
                                value={mealsNeededToday}
                                onChange={(e) => { setMealsNeededToday(e.target.value); setSaved(false); }}
                                min="0"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Food Types */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-2">
                        <Utensils className="w-5 h-5 text-green-600" />
                        <h3 className="font-bold text-gray-800">Accepted Food Types</h3>
                    </div>
                    <p className="text-sm text-gray-500 mb-4">Select which types of food your organization can accept. Leave all unselected to accept everything.</p>
                    <div className="flex flex-wrap gap-2">
                        {FOOD_TYPE_OPTIONS.map((type) => (
                            <button
                                key={type}
                                onClick={() => toggleFoodType(type)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${acceptedFoodTypes.includes(type)
                                    ? 'bg-green-600 text-white border-green-600 shadow-sm'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-green-300'
                                    }`}
                            >
                                {type.replace(/_/g, ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Service Radius */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <MapPin className="w-5 h-5 text-blue-600" />
                        <h3 className="font-bold text-gray-800">Service Radius</h3>
                    </div>
                    <div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-500">Pickup area radius</span>
                            <span className="font-bold text-blue-600">{serviceRadiusKm} km</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="100"
                            value={serviceRadiusKm}
                            onChange={(e) => { setServiceRadiusKm(parseInt(e.target.value)); setSaved(false); }}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                            <span>1 km</span>
                            <span>50 km</span>
                            <span>100 km</span>
                        </div>
                    </div>

                    <div className="mt-8">
                        <h4 className="font-bold text-gray-800 mb-2">Organization Location</h4>
                        <p className="text-sm text-gray-500 mb-4">Click on the map to set your organization's exact location. This is used to find nearby donations.</p>

                        {location ? (
                            <>
                                <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height: '300px' }}>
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
                            <div className="h-48 bg-gray-100 rounded-xl flex items-center justify-center">
                                <div className="text-center">
                                    <Loader2 className="w-8 h-8 text-gray-400 mx-auto animate-spin mb-2" />
                                    <p className="text-sm text-gray-500">Detecting your location...</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Operating Hours */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-5">
                        <Clock className="w-5 h-5 text-purple-600" />
                        <h3 className="font-bold text-gray-800">Operating Hours</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Time</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => { setStartTime(e.target.value); setSaved(false); }}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">End Time</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => { setEndTime(e.target.value); setSaved(false); }}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors text-sm"
                            />
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className={`w-full py-3.5 rounded-xl font-bold text-white text-lg transition-all ${saving
                        ? 'bg-orange-400 cursor-not-allowed'
                        : 'bg-orange-600 hover:bg-orange-700 shadow-md hover:shadow-lg'
                        }`}
                >
                    {saving ? (
                        <span className="flex items-center justify-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Saving...
                        </span>
                    ) : (
                        'Save Settings'
                    )}
                </button>
            </main>
        </div>
    );
};

export default CapacitySettings;
