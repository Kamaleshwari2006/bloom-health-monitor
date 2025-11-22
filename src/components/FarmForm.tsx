import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";

const farmSchema = z.object({
  farmName: z.string().min(1, "Farm name is required").max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  cropType: z.string().min(1, "Crop type is required").max(50),
  areaHectares: z.number().positive("Area must be positive"),
});

interface FarmFormProps {
  userId: string;
  onFarmAdded: (farm: any) => void;
}

const FarmForm = ({ userId, onFarmAdded }: FarmFormProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    farmName: "",
    latitude: "",
    longitude: "",
    cropType: "",
    areaHectares: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate inputs
      const validated = farmSchema.parse({
        farmName: formData.farmName,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        cropType: formData.cropType,
        areaHectares: parseFloat(formData.areaHectares),
      });

      const { data, error } = await supabase
        .from("farms")
        .insert({
          user_id: userId,
          farm_name: validated.farmName,
          latitude: validated.latitude,
          longitude: validated.longitude,
          crop_type: validated.cropType,
          area_hectares: validated.areaHectares,
        })
        .select()
        .single();

      if (error) throw error;

      // Generate mock NDVI reading
      const healthStatuses = ["good", "normal", "low"];
      const randomStatus = healthStatuses[Math.floor(Math.random() * healthStatuses.length)];
      const ndviValue = 
        randomStatus === "good" ? 0.6 + Math.random() * 0.3 :
        randomStatus === "normal" ? 0.3 + Math.random() * 0.3 :
        0.1 + Math.random() * 0.2;

      await supabase.from("ndvi_readings").insert({
        farm_id: data.id,
        ndvi_value: ndviValue,
        health_status: randomStatus,
        satellite_source: "Landsat 8",
      });

      onFarmAdded(data);
      
      // Reset form
      setFormData({
        farmName: "",
        latitude: "",
        longitude: "",
        cropType: "",
        areaHectares: "",
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error(error.message || "Failed to add farm");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="farmName">Farm Name</Label>
        <Input
          id="farmName"
          placeholder="Green Valley Farm"
          value={formData.farmName}
          onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="latitude">Latitude</Label>
          <Input
            id="latitude"
            type="number"
            step="any"
            placeholder="37.7749"
            value={formData.latitude}
            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="longitude">Longitude</Label>
          <Input
            id="longitude"
            type="number"
            step="any"
            placeholder="-122.4194"
            value={formData.longitude}
            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cropType">Crop Type</Label>
        <Input
          id="cropType"
          placeholder="Wheat, Corn, Rice, etc."
          value={formData.cropType}
          onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="areaHectares">Area (Hectares)</Label>
        <Input
          id="areaHectares"
          type="number"
          step="any"
          placeholder="10.5"
          value={formData.areaHectares}
          onChange={(e) => setFormData({ ...formData, areaHectares: e.target.value })}
          required
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Adding Farm..." : "Add Farm"}
      </Button>
    </form>
  );
};

export default FarmForm;
