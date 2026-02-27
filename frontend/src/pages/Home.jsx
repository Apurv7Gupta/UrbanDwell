import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import {
  Search,
  MapPin,
  DollarSign,
  Home as HomeIcon,
  Users,
  Building2,
  Plus,
  LogOut,
  User,
  Wallet,
  Loader2,
  Phone,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export const Home = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [tenantPreference, setTenantPreference] = useState("all");

  const fetchRooms = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("rooms")
        .select("*, profiles(username, avatar_url)");

      if (searchLocation) {
        query = query.ilike("location", `%${searchLocation}%`);
      }

      if (minPrice) {
        query = query.gte("rent", parseInt(minPrice));
      }

      if (maxPrice) {
        query = query.lte("rent", parseInt(maxPrice));
      }

      if (propertyType !== "all") {
        query = query.eq("property_type", propertyType);
      }

      if (tenantPreference !== "all") {
        query = query.eq("tenant_preference", tenantPreference);
      }

      const { data, error } = await query.order("created_at", {
        ascending: false,
      });

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error("Error fetching rooms:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [searchLocation, minPrice, maxPrice, propertyType, tenantPreference]);

  const getImageUrl = (imagePath) => {
    if (!imagePath)
      return "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800";
    const { data } = supabase.storage
      .from("room-images")
      .getPublicUrl(imagePath);
    return data.publicUrl;
  };

  return (
    <div className="min-h-screen bg-slate-50 relative selection:bg-indigo-100 selection:text-indigo-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--tw-gradient-stops))] from-indigo-100/50 via-slate-50 to-white -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-slate-200/50 shadow-sm supports-[backdrop-filter]:bg-white/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex justify-between items-center">
            {/* Logo & Branding */}
            <div
              className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0"
              onClick={() => navigate("/")}
            >
              <div className="p-2 sm:p-2.5 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg shadow-indigo-200 group-hover:shadow-indigo-300 transition-all duration-300 shrink-0">
                <Building2
                  className="w-5 h-5 sm:w-6 sm:h-6 text-white"
                  strokeWidth={2.5}
                />
              </div>
              <div className="min-w-0">
                <h1
                  className="text-xl sm:text-2xl lg:text-3xl font-extrabold bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 bg-clip-text text-transparent tracking-tight truncate"
                  data-testid="app-title"
                >
                  UrbanDwell
                </h1>
                <p className="hidden xs:block text-[10px] sm:text-xs font-semibold text-slate-500 tracking-wider uppercase mt-0.5 truncate">
                  Find your perfect room
                </p>
              </div>
            </div>

            {/* Navigation & Actions */}
            <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
              {user ? (
                <>
                  <Button
                    onClick={() => navigate("/my-rooms")}
                    variant="ghost"
                    className="hidden md:flex items-center gap-2 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full px-4 lg:px-5 transition-colors"
                    data-testid="my-rooms-btn"
                  >
                    <Home className="w-4 h-4" />
                    <span className="font-medium">My Rooms</span>
                  </Button>

                  <Button
                    onClick={() => navigate("/add-room")}
                    className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-full px-3 sm:px-4 lg:px-5 shadow-md hover:shadow-lg hover:shadow-indigo-200 transition-all duration-300"
                    data-testid="add-room-btn"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="font-medium hidden sm:inline">
                      Add Room
                    </span>
                  </Button>

                  {/* Divider */}
                  <div className="h-8 w-px bg-slate-200 mx-1 hidden md:block"></div>

                  <Button
                    onClick={async () => {
                      await signOut();
                      navigate("/auth");
                    }}
                    variant="ghost"
                    className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full px-3 sm:px-4 transition-colors"
                    data-testid="logout-btn"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="font-medium hidden sm:inline">Logout</span>
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => navigate("/auth")}
                  className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full px-4 sm:px-6 shadow-md hover:shadow-lg transition-all duration-300"
                  data-testid="login-btn"
                >
                  <User className="w-4 h-4" />
                  <span className="font-medium hidden sm:inline">
                    Login / Sign Up
                  </span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Search and Filters */}
      <Card
        className="mb-8 border-none bg-none overflow-hidden shadow-none"
        data-testid="search-filters-card"
      >
        <CardContent className="p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
            {/* Location Search */}
            <div className="md:col-span-2 lg:col-span-2 space-y-2">
              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                Location
              </label>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 transition-all duration-200 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10 focus-within:border-indigo-500 shadow-sm">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Where do you want to live?"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                  data-testid="location-search-input"
                />
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                Budget Range
              </label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Min"
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="bg-slate-50 border-slate-200 rounded-xl focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 shadow-sm font-medium"
                  data-testid="min-price-input"
                />
                <span className="text-slate-300 font-medium">-</span>
                <Input
                  placeholder="Max"
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bg-slate-50 border-slate-200 rounded-xl focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-emerald-500/10 focus-visible:border-emerald-500 shadow-sm font-medium"
                  data-testid="max-price-input"
                />
              </div>
            </div>

            {/* Property Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
                <HomeIcon className="w-3.5 h-3.5 text-blue-500" />
                Property
              </label>
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger
                  className="bg-slate-50 border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 shadow-sm font-medium"
                  data-testid="property-type-select"
                >
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent className="rounded-xl shadow-lg border-slate-100 bg-white">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="1 BHK">1 BHK</SelectItem>
                  <SelectItem value="2 BHK">2 BHK</SelectItem>
                  <SelectItem value="Studio">Studio</SelectItem>
                  <SelectItem value="1 Bed">1 Bed</SelectItem>
                  <SelectItem value="2 Bed">2 Bed</SelectItem>
                  <SelectItem value="3 Bed">3 Bed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tenant Preference */}
            <div className="space-y-2">
              <label className="text-xs font-bold tracking-wider text-slate-500 uppercase flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-orange-500" />
                Looking For
              </label>
              <Select
                value={tenantPreference}
                onValueChange={setTenantPreference}
              >
                <SelectTrigger
                  className="bg-slate-50 border-slate-200 rounded-xl focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm font-medium"
                  data-testid="tenant-preference-select"
                >
                  <SelectValue placeholder="All Tenants" />
                </SelectTrigger>
                <SelectContent className="rounded-xl shadow-lg border-slate-100">
                  <SelectItem value="all">All Tenants</SelectItem>
                  <SelectItem value="Bachelor">Bachelor</SelectItem>
                  <SelectItem value="Family">Family</SelectItem>
                  <SelectItem value="Girls">Girls</SelectItem>
                  <SelectItem value="Working">Working Professional</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rooms Grid */}
      <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">
        Available Rooms
      </h2>
      <div className="flex items-center px-5">
        {loading ? (
          <div className="text-center py-12 text-slate-600">
            Loading rooms...
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-12 text-slate-600">
            No rooms found matching your criteria
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <Card
                key={room.id}
                className="overflow-hidden hover:shadow-xl transition-shadow duration-300 border-slate-200 bg-white"
                data-testid={`room-card-${room.id}`}
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={getImageUrl(room.images?.[0])}
                    alt={room.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    data-testid={`room-image-${room.id}`}
                  />
                </div>
                <CardContent className="p-5">
                  <h3
                    className="text-xl font-semibold text-slate-900 mb-3"
                    data-testid={`room-title-${room.id}`}
                  >
                    {room.title}
                  </h3>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-slate-600">
                      <MapPin className="h-4 w-4 mr-2 text-indigo-600" />
                      <span
                        className="text-sm"
                        data-testid={`room-location-${room.id}`}
                      >
                        {room.location}
                      </span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                      <span
                        className="text-sm font-semibold"
                        data-testid={`room-rent-${room.id}`}
                      >
                        ₹{room.rent}/month
                      </span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <HomeIcon className="h-4 w-4 mr-2 text-blue-600" />
                      <span
                        className="text-sm"
                        data-testid={`room-property-type-${room.id}`}
                      >
                        {room.property_type}
                      </span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <Users className="h-4 w-4 mr-2 text-purple-600" />
                      <span
                        className="text-sm"
                        data-testid={`room-tenant-preference-${room.id}`}
                      >
                        {room.tenant_preference}
                      </span>
                    </div>
                  </div>
                  {room.contact_number && (
                    <Button
                      className="w-full bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                      onClick={() => window.open(`tel:${room.contact_number}`)}
                      data-testid={`contact-owner-btn-${room.id}`}
                    >
                      Contact Owner
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
