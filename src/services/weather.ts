export interface WeatherData {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      weather_code: number;
      wind_speed_10m: number;
      time: string;
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      apparent_temperature_max: number[];
      wind_speed_10m_max: number[];
      precipitation_probability_max: number[];
    };
    timezone: string;
  }
  
  export interface LocationInfo {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country: string;
    admin1?: string;
  }
  
  const OPEN_METEO_BASE = "https://api.open-meteo.com/v1/forecast";
  const GEOCODE_BASE = "https://geocoding-api.open-meteo.com/v1/search";
  
  export async function searchLocation(query: string): Promise<LocationInfo[]> {
    if (!query.trim()) return [];
    try {
      const res = await fetch(`${GEOCODE_BASE}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
      const data = await res.json();
      return data.results || [];
    } catch (error) {
      console.error("Error fetching location:", error);
      return [];
    }
  }
  
  export async function getWeather(lat: number, lon: number): Promise<WeatherData | null> {
    try {
      const url = `${OPEN_METEO_BASE}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,wind_speed_10m_max,precipitation_probability_max&timezone=auto`;
      const res = await fetch(url);
      const data = await res.json();
      return data as WeatherData;
    } catch (error) {
      console.error("Error fetching weather:", error);
      return null;
    }
  }
  
  // Map WMO weather codes to user friendly names and icons
  export function getWeatherDetails(code: number) {
    switch (code) {
      case 0:
        return { label: "Clear sky", type: "clear" };
      case 1:
      case 2:
      case 3:
        return { label: "Partly cloudy", type: "cloudy" };
      case 45:
      case 48:
        return { label: "Fog", type: "fog" };
      case 51:
      case 53:
      case 55:
      case 56:
      case 57:
        return { label: "Drizzle", type: "drizzle" };
      case 61:
      case 63:
      case 65:
      case 66:
      case 67:
      case 80:
      case 81:
      case 82:
        return { label: "Rain", type: "rain" };
      case 71:
      case 73:
      case 75:
      case 77:
      case 85:
      case 86:
        return { label: "Snow", type: "snow" };
      case 95:
      case 96:
      case 99:
        return { label: "Thunderstorm", type: "thunder" };
      default:
        return { label: "Unknown", type: "unknown" };
    }
  }