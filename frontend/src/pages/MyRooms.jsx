import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  MapPin,
  DollarSign,
  Home as HomeIcon,
  Users,
} from "lucide-react";

export const MyRooms = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyRooms = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRooms(data || []);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      toast.error("Failed to load your rooms");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchMyRooms();
  }, [user]);

  const handleDelete = async (roomId, images) => {
    try {
      if (images && images.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("room-images")
          .remove(images);

        if (storageError) console.error("Error deleting images:", storageError);
      }

      const { error } = await supabase.from("rooms").delete().eq("id", roomId);

      if (error) throw error;

      toast.success("Room deleted successfully");
      fetchMyRooms();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath)
      return "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800";
    const { data } = supabase.storage
      .from("room-images")
      .getPublicUrl(imagePath);
    return data.publicUrl;
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="text-slate-600 hover:text-slate-900"
              data-testid="back-btn"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold bg-linear-to-r from-slate-900 to-indigo-900 bg-clip-text text-transparent">
              My Rooms
            </h1>
          </div>
          <Button
            onClick={() => navigate("/add-room")}
            className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
            data-testid="add-room-btn"
          >
            Add New Room
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-600">
            Loading your rooms...
          </div>
        ) : rooms.length === 0 ? (
          <Card className="shadow-lg border-slate-200">
            <CardContent className="p-12 text-center">
              <p className="text-slate-600 mb-4">
                You haven't added any rooms yet
              </p>
              <Button
                onClick={() => navigate("/add-room")}
                className="bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
              >
                Add Your First Room
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            data-testid="my-rooms-grid"
          >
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
                    className="w-full h-full object-cover"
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
                      <span className="text-sm">{room.location}</span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                      <span className="text-sm font-semibold">
                        ${room.rent}/month
                      </span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <HomeIcon className="h-4 w-4 mr-2 text-blue-600" />
                      <span className="text-sm">{room.property_type}</span>
                    </div>
                    <div className="flex items-center text-slate-600">
                      <Users className="h-4 w-4 mr-2 text-purple-600" />
                      <span className="text-sm">{room.tenant_preference}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 border-indigo-300 text-indigo-600 hover:bg-indigo-50"
                      onClick={() => navigate(`/edit-room/${room.id}`)}
                      data-testid={`edit-btn-${room.id}`}
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                          data-testid={`delete-btn-${room.id}`}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Room</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this room listing?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(room.id, room.images)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
