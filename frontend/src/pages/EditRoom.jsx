import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Upload, ArrowLeft, X } from "lucide-react";

export const EditRoom = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    rent: "",
    property_type: "",
    tenant_preference: "",
    contact_number: "",
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  useEffect(() => {
    fetchRoom();
  }, [id]);

  const fetchRoom = async () => {
    try {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;

      if (data.owner_id !== user?.id) {
        toast.error("You do not have permission to edit this room");
        navigate("/my-rooms");
        return;
      }

      setFormData({
        title: data.title,
        description: data.description || "",
        location: data.location,
        rent: data.rent.toString(),
        property_type: data.property_type,
        tenant_preference: data.tenant_preference,
        contact_number: data.contact_number,
      });
      setExistingImages(data.images || []);
    } catch (error) {
      toast.error(error.message);
      navigate("/my-rooms");
    }
  };

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNewImageChange = (e) => {
    const files = Array.from(e.target.files);
    setNewImageFiles(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setNewImagePreviews(previews);
  };

  const removeExistingImage = async (imagePath) => {
    try {
      const { error } = await supabase.storage
        .from("room-images")
        .remove([imagePath]);

      if (error) throw error;

      setExistingImages((prev) => prev.filter((img) => img !== imagePath));
      toast.success("Image removed");
    } catch (error) {
      toast.error("Failed to remove image");
    }
  };

  const uploadNewImages = async () => {
    const uploadedPaths = [];

    for (const file of newImageFiles) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}_${Math.random()
        .toString(36)
        .substring(7)}.${fileExt}`;

      const { error } = await supabase.storage
        .from("room-images")
        .upload(fileName, file);

      if (error) throw error;
      uploadedPaths.push(fileName);
    }

    return uploadedPaths;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setUploading(true);

    try {
      let allImages = [...existingImages];

      if (newImageFiles.length > 0) {
        const newPaths = await uploadNewImages();
        allImages = [...allImages, ...newPaths];
      }
      setUploading(false);

      const { error } = await supabase
        .from("rooms")
        .update({
          ...formData,
          rent: parseInt(formData.rent),
          images: allImages,
        })
        .eq("id", id);

      if (error) throw error;

      toast.success("Room updated successfully!");
      navigate("/my-rooms");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    const { data } = supabase.storage
      .from("room-images")
      .getPublicUrl(imagePath);
    return data.publicUrl;
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-3xl mx-auto py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/my-rooms")}
          className="mb-4 text-slate-600 hover:text-slate-900"
          data-testid="back-btn"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <Card
          className="shadow-xl border-slate-200"
          data-testid="edit-room-card"
        >
          <CardHeader>
            <CardTitle className="text-3xl font-bold bg-linear-to-r from-slate-900 to-indigo-900 bg-clip-text text-transparent">
              Edit Room
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  required
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="title-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  rows={4}
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="description-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  required
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="location-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rent">Rent (₹/month) *</Label>
                <Input
                  id="rent"
                  type="number"
                  value={formData.rent}
                  onChange={(e) => handleChange("rent", e.target.value)}
                  required
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="rent-input"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="property_type">Property Type *</Label>
                <Select
                  value={formData.property_type}
                  onValueChange={(value) =>
                    handleChange("property_type", value)
                  }
                  required
                >
                  <SelectTrigger
                    className="border-slate-300"
                    data-testid="property-type-select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 BHK">1 BHK</SelectItem>
                    <SelectItem value="2 BHK">2 BHK</SelectItem>
                    <SelectItem value="Studio">Studio</SelectItem>
                    <SelectItem value="1 Bed">1 Bed</SelectItem>
                    <SelectItem value="2 Bed">2 Bed</SelectItem>
                    <SelectItem value="3 Bed">3 Bed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="tenant_preference">Tenant Preference *</Label>
                <Select
                  value={formData.tenant_preference}
                  onValueChange={(value) =>
                    handleChange("tenant_preference", value)
                  }
                  required
                >
                  <SelectTrigger
                    className="border-slate-300"
                    data-testid="tenant-preference-select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bachelor">Bachelor</SelectItem>
                    <SelectItem value="Family">Family</SelectItem>
                    <SelectItem value="Girls">Girls</SelectItem>
                    <SelectItem value="Working">
                      Working Professional
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contact_number">Contact Number *</Label>
                <Input
                  id="contact_number"
                  value={formData.contact_number}
                  onChange={(e) =>
                    handleChange("contact_number", e.target.value)
                  }
                  required
                  className="border-slate-300 focus:border-indigo-500 focus:ring-indigo-500"
                  data-testid="contact-input"
                />
              </div>

              <div className="space-y-2">
                <Label>Existing Images</Label>
                {existingImages.length > 0 ? (
                  <div className="grid grid-cols-3 gap-4">
                    {existingImages.map((img, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={getImageUrl(img)}
                          alt={`Existing ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(img)}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-600">No existing images</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-images">Add New Images</Label>
                <div className="flex items-center gap-4">
                  <label
                    htmlFor="new-images"
                    className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Choose Images</span>
                  </label>
                  <Input
                    id="new-images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleNewImageChange}
                    className="hidden"
                    data-testid="new-image-input"
                  />
                  <span className="text-sm text-slate-600">
                    {newImageFiles.length} new{" "}
                    {newImageFiles.length === 1 ? "image" : "images"}
                  </span>
                </div>
                {newImagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    {newImagePreviews.map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`New preview ${idx + 1}`}
                        className="w-full h-24 object-cover rounded-lg border border-slate-200"
                      />
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-linear-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white"
                data-testid="submit-btn"
              >
                {loading
                  ? uploading
                    ? "Uploading Images..."
                    : "Updating Room..."
                  : "Update Room"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
