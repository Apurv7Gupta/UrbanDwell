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
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1
              className="text-4xl font-bold bg-linear-to-r from-slate-900 to-indigo-900 bg-clip-text text-transparent"
              data-testid="app-title"
            >
              UrbanDwell
            </h1>
            <p className="text-slate-600 mt-2">Find your perfect room</p>
          </div>
          <div className="flex gap-3">
            {user ? (
              <>
                <Button
                  onClick={() => navigate("/my-rooms")}
                  variant="outline"
                  className="border-slate-300 hover:bg-slate-100"
                  data-testid="my-rooms-btn"
                >
                  My Rooms
                </Button>
                <Button
                  onClick={() => navigate("/add-room")}
                  className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
                  data-testid="add-room-btn"
                >
                  Add Room
                </Button>
                <Button
                  onClick={async () => {
                    await signOut();
                    navigate("/auth");
                  }}
                  className="bg-red-500 hover:bg-red-600 text-white"
                  data-testid="logout-btn"
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button
                onClick={() => navigate("/auth")}
                className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
                data-testid="login-btn"
              >
                Login / Sign Up
              </Button>
            )}
          </div>
        </div>

        {/* Search and Filters */}
        <Card
          className="mb-8 shadow-lg border-slate-200"
          data-testid="search-filters-card"
        >
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* Location Search */}
              <div className="md:col-span-2 flex items-center gap-2 border border-slate-300 rounded-md px-3 py-2 focus-within:ring-1 focus-within:ring-indigo-500">
                <Search className="h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by Location"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="flex-1 outline-none"
                  data-testid="location-search-input"
                />
              </div>

              {/* Price Range */}
              <div className="flex gap-2">
                <Input
                  placeholder="Min Price"
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="min-price-input"
                />
                <Input
                  placeholder="Max Price"
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="max-price-input"
                />
              </div>

              {/* Property Type */}
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger
                  className="border-slate-300"
                  data-testid="property-type-select"
                >
                  <SelectValue placeholder="Property Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="1 BHK">1 BHK</SelectItem>
                  <SelectItem value="2 BHK">2 BHK</SelectItem>
                  <SelectItem value="Studio">Studio</SelectItem>
                  <SelectItem value="1 Bed">1 Bed</SelectItem>
                  <SelectItem value="2 Bed">2 Bed</SelectItem>
                  <SelectItem value="3 Bed">3 Bed</SelectItem>
                </SelectContent>
              </Select>

              {/* Tenant Preference */}
              <Select
                value={tenantPreference}
                onValueChange={setTenantPreference}
              >
                <SelectTrigger
                  className="border-slate-300"
                  data-testid="tenant-preference-select"
                >
                  <SelectValue placeholder="Tenant Preference" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tenants</SelectItem>
                  <SelectItem value="Bachelor">Bachelor</SelectItem>
                  <SelectItem value="Family">Family</SelectItem>
                  <SelectItem value="Girls">Girls</SelectItem>
                  <SelectItem value="Working">Working Professional</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Rooms Grid */}
        <div data-testid="rooms-grid">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Available Rooms
          </h2>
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
                        onClick={() =>
                          window.open(`tel:${room.contact_number}`)
                        }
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
    </div>
  );
};
