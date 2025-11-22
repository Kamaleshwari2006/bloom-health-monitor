import { CheckCircle2, AlertCircle, XCircle } from "lucide-react";

interface HealthIndicatorProps {
  status: "good" | "normal" | "low";
}

const HealthIndicator = ({ status }: HealthIndicatorProps) => {
  const getStatusInfo = () => {
    switch (status) {
      case "good":
        return {
          icon: <CheckCircle2 className="h-5 w-5" />,
          label: "Good Bloom",
          description: "Healthy vegetation, NDVI > 0.6",
          color: "text-health-good",
          bg: "bg-health-good/10",
        };
      case "normal":
        return {
          icon: <AlertCircle className="h-5 w-5" />,
          label: "Normal Bloom",
          description: "Moderate health, NDVI 0.3-0.6",
          color: "text-health-normal",
          bg: "bg-health-normal/10",
        };
      case "low":
        return {
          icon: <XCircle className="h-5 w-5" />,
          label: "Low Bloom",
          description: "Stressed vegetation, NDVI < 0.3",
          color: "text-health-low",
          bg: "bg-health-low/10",
        };
    }
  };

  const info = getStatusInfo();

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg ${info.bg}`}>
      <div className={info.color}>{info.icon}</div>
      <div className="flex-1">
        <p className={`font-medium ${info.color}`}>{info.label}</p>
        <p className="text-sm text-muted-foreground">{info.description}</p>
      </div>
    </div>
  );
};

export default HealthIndicator;
