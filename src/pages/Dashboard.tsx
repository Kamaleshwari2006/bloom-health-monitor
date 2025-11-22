import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Leaf, LogOut } from "lucide-react";
import { toast } from "sonner";
import FarmForm from "@/components/FarmForm";
import NDVIMap from "@/components/NDVIMap";
import HealthIndicator from "@/components/HealthIndicator";
import { Card } from "@/components/ui/card";

interface Farm {
  id: string;
  farm_name: string;
  latitude: number;
  longitude: number;
  crop_type: string;
  area_hectares: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user) {
      navigate("/auth");
      return;
    }

    setUser(session.user);
    await loadProfile(session.user.id);
    await loadFarms(session.user.id);
    setLoading(false);
  };

  const loadProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) {
      console.error("Error loading profile:", error);
    } else {
      setProfile(data);
    }
  };

  const loadFarms = async (userId: string) => {
    const { data, error } = await supabase
      .from("farms")
      .select("*")
      .eq("user_id", userId);

    if (error) {
      console.error("Error loading farms:", error);
    } else {
      setFarms(data || []);
      if (data && data.length > 0) {
        setSelectedFarm(data[0]);
      }
    }
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Error signing out");
    } else {
      navigate("/");
    }
  };

  const handleFarmAdded = (newFarm: Farm) => {
    setFarms([...farms, newFarm]);
    setSelectedFarm(newFarm);
    toast.success("Farm added successfully!");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Leaf className="h-12 w-12 text-primary animate-pulse mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-foreground">BloomWatch</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium">{profile?.full_name}</p>
                <p className="text-xs text-muted-foreground capitalize">{profile?.user_type}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Sidebar - Farm Form */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">Add Farm Location</h2>
              <FarmForm userId={user?.id} onFarmAdded={handleFarmAdded} />
            </Card>

            {/* Farm List */}
            {farms.length > 0 && (
              <Card className="p-6">
                <h3 className="font-semibold mb-4">Your Farms</h3>
                <div className="space-y-2">
                  {farms.map((farm) => (
                    <button
                      key={farm.id}
                      onClick={() => setSelectedFarm(farm)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        selectedFarm?.id === farm.id
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card hover:bg-muted border-border"
                      }`}
                    >
                      <div className="font-medium">{farm.farm_name}</div>
                      <div className="text-sm opacity-90">{farm.crop_type}</div>
                    </button>
                  ))}
                </div>
              </Card>
            )}

            {/* Health Indicators Legend */}
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Health Indicators</h3>
              <div className="space-y-3">
                <HealthIndicator status="good" />
                <HealthIndicator status="normal" />
                <HealthIndicator status="low" />
              </div>
            </Card>
          </div>

          {/* Right Side - Map */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">NDVI Map Visualization</h2>
              {selectedFarm ? (
                <NDVIMap farm={selectedFarm} />
              ) : (
                <div className="h-[600px] flex items-center justify-center bg-muted rounded-lg">
                  <div className="text-center text-muted-foreground">
                    <Leaf className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>Add a farm location to view the NDVI map</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
