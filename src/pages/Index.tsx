import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Leaf, Map, MessageSquare, BarChart3, Satellite, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        navigate("/dashboard");
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        navigate("/dashboard");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        
        <div className="container relative mx-auto px-4 py-16 md:py-24">
          <nav className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-2">
              <Leaf className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold text-foreground">BloomWatch</span>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => navigate("/auth")}>
                Sign In
              </Button>
              <Button onClick={() => navigate("/auth")}>
                Get Started
              </Button>
            </div>
          </nav>

          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h1 className="text-5xl md:text-7xl font-bold text-foreground tracking-tight">
              Monitor Your Crops with{" "}
              <span className="text-primary">Satellite Precision</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Real-time NDVI analysis from space. Make data-driven decisions to optimize your harvest 
              and receive instant SMS alerts about your crop health.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" className="text-lg" onClick={() => navigate("/auth")}>
                Start Monitoring
              </Button>
              <Button size="lg" variant="outline" className="text-lg">
                Watch Demo
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-8 pt-12 max-w-2xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">10K+</div>
                <div className="text-sm text-muted-foreground">Farmers</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">50K+</div>
                <div className="text-sm text-muted-foreground">Hectares</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">98%</div>
                <div className="text-sm text-muted-foreground">Accuracy</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Everything You Need for Precision Agriculture
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powered by Google Earth Engine, Landsat, and Sentinel satellite imagery
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6 hover:shadow-lg transition-shadow border-2">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Satellite className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Satellite NDVI Analysis</h3>
              <p className="text-muted-foreground">
                Real-time vegetation health monitoring using advanced satellite imagery from Landsat and Sentinel.
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow border-2">
              <div className="bg-accent/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Map className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Interactive Maps</h3>
              <p className="text-muted-foreground">
                Visualize bloom health with color-coded indicators on interactive maps powered by Leaflet.
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow border-2">
              <div className="bg-health-good/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Bell className="h-6 w-6 text-health-good" />
              </div>
              <h3 className="text-xl font-semibold mb-2">SMS Alerts</h3>
              <p className="text-muted-foreground">
                Get instant notifications about crop conditions and actionable irrigation advice via Twilio.
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow border-2">
              <div className="bg-secondary/20 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6 text-secondary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Time-Series Analytics</h3>
              <p className="text-muted-foreground">
                Track bloom health trends over time for research and regional monitoring insights.
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow border-2">
              <div className="bg-health-normal/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-health-normal" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Expert Recommendations</h3>
              <p className="text-muted-foreground">
                Receive data-driven advice for irrigation, fertilization, and crop care based on NDVI data.
              </p>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow border-2">
              <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                <Leaf className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Sustainable Farming</h3>
              <p className="text-muted-foreground">
                Promote eco-friendly practices and reduce yield losses through informed decision-making.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Health Indicators Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Clear Health Indicators
            </h2>
            <p className="text-xl text-muted-foreground">
              Understand your crop's condition at a glance
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card className="p-6 border-2 border-health-good bg-health-good/5">
              <div className="w-16 h-16 rounded-full bg-health-good mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-center mb-2">Good Bloom</h3>
              <p className="text-center text-muted-foreground">
                Healthy vegetation with optimal NDVI values. Crops are thriving.
              </p>
            </Card>

            <Card className="p-6 border-2 border-health-normal bg-health-normal/5">
              <div className="w-16 h-16 rounded-full bg-health-normal mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-center mb-2">Normal Bloom</h3>
              <p className="text-center text-muted-foreground">
                Moderate vegetation health. Monitor closely for any changes.
              </p>
            </Card>

            <Card className="p-6 border-2 border-health-low bg-health-low/5">
              <div className="w-16 h-16 rounded-full bg-health-low mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-center mb-2">Low Bloom</h3>
              <p className="text-center text-muted-foreground">
                Stressed vegetation. Immediate attention and care required.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Farming?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Join thousands of farmers making data-driven decisions with BloomWatch
          </p>
          <Button size="lg" variant="secondary" className="text-lg" onClick={() => navigate("/auth")}>
            Get Started Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 BloomWatch. Empowering sustainable agriculture through technology.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
