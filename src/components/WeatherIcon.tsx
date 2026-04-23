import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning 
} from "lucide-react";
import { cn } from "@/src/lib/utils";

interface WeatherIconProps {
  type: string;
  className?: string;
}

export function WeatherIcon({ type, className }: WeatherIconProps) {
  const props = { className: cn("w-6 h-6", className) };
  
  switch (type) {
    case "clear":
      return <Sun {...props} />;
    case "cloudy":
      return <CloudSun {...props} />;
    case "fog":
      return <CloudFog {...props} />;
    case "drizzle":
      return <CloudDrizzle {...props} />;
    case "rain":
      return <CloudRain {...props} />;
    case "snow":
      return <CloudSnow {...props} />;
    case "thunder":
      return <CloudLightning {...props} />;
    default:
      return <Cloud {...props} />;
  }
}