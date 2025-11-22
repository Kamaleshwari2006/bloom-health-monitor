import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Fix for default marker icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface Farm {
  id: string;
  farm_name: string;
  latitude: number;
  longitude: number;
  crop_type: string;
  area_hectares: number;
}

interface NDVIReading {
  ndvi_value: number;
  health_status: string;
  reading_date: string;
  satellite_source: string;
}

const NDVIMap = ({ farm }: { farm: Farm }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const [ndviData, setNdviData] = useState<NDVIReading | null>(null);

  useEffect(() => {
    loadNDVIData();
  }, [farm.id]);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    // Initialize map
    map.current = L.map(mapContainer.current).setView(
      [farm.latitude, farm.longitude],
      13
    );

    // Add OpenStreetMap tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map.current);

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!map.current || !ndviData) return;

    // Clear existing layers except base layer
    map.current.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Circle) {
        map.current?.removeLayer(layer);
      }
    });

    // Center map on farm
    map.current.setView([farm.latitude, farm.longitude], 13);

    // Determine color based on health status
    const getColor = (status: string) => {
      switch (status) {
        case "good":
          return "#22c55e"; // green
        case "normal":
          return "#eab308"; // yellow
        case "low":
          return "#ef4444"; // red
        default:
          return "#6b7280"; // gray
      }
    };

    // Add marker
    const marker = L.marker([farm.latitude, farm.longitude])
      .addTo(map.current)
      .bindPopup(
        `<div class="p-2">
          <h3 class="font-bold text-lg">${farm.farm_name}</h3>
          <p class="text-sm">Crop: ${farm.crop_type}</p>
          <p class="text-sm">Area: ${farm.area_hectares} ha</p>
          <p class="text-sm">NDVI: ${ndviData.ndvi_value.toFixed(3)}</p>
          <p class="text-sm">Status: <span style="color: ${getColor(ndviData.health_status)}">${ndviData.health_status.toUpperCase()}</span></p>
          <p class="text-xs text-gray-500 mt-1">${ndviData.satellite_source}</p>
        </div>`
      );

    // Add circle to represent farm area
    const radius = Math.sqrt(farm.area_hectares * 10000 / Math.PI); // Convert hectares to radius in meters
    L.circle([farm.latitude, farm.longitude], {
      color: getColor(ndviData.health_status),
      fillColor: getColor(ndviData.health_status),
      fillOpacity: 0.3,
      radius: radius,
    }).addTo(map.current);

    marker.openPopup();
  }, [farm, ndviData]);

  const loadNDVIData = async () => {
    try {
      const { data, error } = await supabase
        .from("ndvi_readings")
        .select("*")
        .eq("farm_id", farm.id)
        .order("reading_date", { ascending: false })
        .limit(1)
        .single();

      if (error) throw error;
      setNdviData(data);
    } catch (error: any) {
      console.error("Error loading NDVI data:", error);
      toast.error("Failed to load NDVI data");
    }
  };

  return (
    <div className="space-y-4">
      {ndviData && (
        <div className="bg-muted p-4 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">NDVI Value</p>
              <p className="text-2xl font-bold">{ndviData.ndvi_value.toFixed(3)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Health Status</p>
              <p className={`text-2xl font-bold ${
                ndviData.health_status === "good" ? "text-health-good" :
                ndviData.health_status === "normal" ? "text-health-normal" :
                "text-health-low"
              }`}>
                {ndviData.health_status.toUpperCase()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Source</p>
              <p className="text-lg font-medium">{ndviData.satellite_source}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Reading Date</p>
              <p className="text-lg font-medium">
                {new Date(ndviData.reading_date).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}

      <div
        ref={mapContainer}
        className="h-[500px] rounded-lg shadow-md border border-border"
      />

      <div className="bg-accent/10 p-4 rounded-lg border border-accent/20">
        <p className="text-sm text-foreground">
          <span className="font-semibold">Note:</span> This is a demonstration using simulated NDVI data. 
          In production, this would connect to Google Earth Engine API to fetch real Landsat/Sentinel imagery.
        </p>
      </div>
    </div>
  );
};

export default NDVIMap;
