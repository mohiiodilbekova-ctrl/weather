import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Droplets, Wind, Thermometer, CloudRain } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getWeather, searchLocation, getWeatherDetails, type WeatherData, type LocationInfo } from './services/weather';
import { WeatherIcon } from './components/WeatherIcon';
import { cn } from './lib/utils';

export default function App() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [searchResults, setSearchResults] = useState<LocationInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  // default to Tashkent if no location is selected
  useEffect(() => {
    const fetchDefault = async () => {
      // Default: Tashkent
      const defaultLoc = {
        id: 1512569,
        name: "Tashkent",
        latitude: 41.2646,
        longitude: 69.2163,
        country: "Uzbekistan",
        admin1: "Tashkent"
      };
      await handleSelectLocation(defaultLoc);
    };
    fetchDefault();
  }, []);

  useEffect(() => {
    if (!query) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchLocation(query);
      setSearchResults(results);
      setIsSearching(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelectLocation = async (loc: LocationInfo) => {
    setLocation(loc);
    setQuery('');
    setSearchResults([]);
    setIsLoading(true);
    setSelectedDayIndex(0);
    const data = await getWeather(loc.latitude, loc.longitude);
    setWeather(data);
    setIsLoading(false);
  };

  const handleGeoLocation = () => {
    if (!navigator.geolocation) return;
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const data = await getWeather(latitude, longitude);
      setWeather(data);
      setLocation({
        id: 0,
        name: "Current Location",
        latitude,
        longitude,
        country: "Auto-detected"
      });
      setSelectedDayIndex(0);
      setIsLoading(false);
    }, () => {
      setIsLoading(false);
      console.warn('Unable to retrieve your location');
    });
  };

  if (!weather || !location) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center font-sans text-slate-50">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-slate-400 font-medium">Loading Aura...</p>
        </div>
      </div>
    );
  }

  const isToday = selectedDayIndex === 0;
  
  const currentTemp = isToday 
    ? Math.round(weather.current.temperature_2m)
    : Math.round(weather.daily.temperature_2m_max[selectedDayIndex]);
    
  const currentDetails = isToday
    ? getWeatherDetails(weather.current.weather_code)
    : getWeatherDetails(weather.daily.weather_code[selectedDayIndex]);

  const feelsLike = isToday
    ? Math.round(weather.current.apparent_temperature)
    : Math.round(weather.daily.apparent_temperature_max[selectedDayIndex]);

  const humidity = isToday
    ? weather.current.relative_humidity_2m
    : weather.daily.precipitation_probability_max?.[selectedDayIndex] ?? 0;

  const humidityLabel = isToday ? "Humidity" : "Rain Prob.";
  const humidityIcon = isToday ? <Droplets className="w-5 h-5" /> : <CloudRain className="w-5 h-5" />;

  const wind = isToday
    ? weather.current.wind_speed_10m
    : weather.daily.wind_speed_10m_max[selectedDayIndex];

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-50 selection:bg-blue-500/30">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-24">
        
        {/* Top Header & Search */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16 relative">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-white">Aura Weather</h1>
            <p className="text-sm text-slate-400 mt-1">Real-time minimalist forecast</p>
          </div>

          <div className="relative w-full md:w-96">
            <div className="relative flex items-center">
              <Search className="absolute left-4 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search city..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-slate-900 rounded-full py-3 pl-11 pr-12 text-sm shadow-sm border border-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium text-slate-100 placeholder:text-slate-500"
              />
              <button 
                onClick={handleGeoLocation}
                className="absolute right-3 p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
                title="Use current location"
              >
                <MapPin className="w-4 h-4" />
              </button>
            </div>

            <AnimatePresence>
              {searchResults.length > 0 && query && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-14 left-0 right-0 bg-slate-900 shadow-xl shadow-black/40 rounded-2xl border border-slate-800 overflow-hidden z-50"
                >
                  {isSearching ? (
                    <div className="p-4 text-sm text-center text-slate-500 relative">Searching...</div>
                  ) : (
                    <ul className="max-h-64 overflow-y-auto">
                      {searchResults.map((loc) => (
                        <li key={loc.id}>
                          <button
                            onClick={() => handleSelectLocation(loc)}
                            className="w-full text-left px-4 py-3 hover:bg-slate-800 flex flex-col transition-colors border-b border-slate-800/50 last:border-0"
                          >
                            <span className="font-medium text-sm text-slate-200">{loc.name}</span>
                            <span className="text-xs text-slate-500 mt-0.5">
                              {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Main Current Weather */}
        <motion.main 
          key={`${location.id}-${selectedDayIndex}`} 
          initial={{ opacity: 0, filter: "blur(10px)", y: 10 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Hero Section */}
          <section className="lg:col-span-8 bg-slate-900 rounded-[32px] p-8 md:p-12 shadow-sm border border-slate-800 flex flex-col justify-between min-h-[360px] relative overflow-hidden">
            
            {/* Ambient Background Glow based on weather */}
            <div className={cn(
              "absolute -top-40 -right-40 w-96 h-96 rounded-full blur-[100px] opacity-20 pointer-events-none transition-colors duration-1000",
              currentDetails.type === 'clear' ? 'bg-yellow-500' :
              currentDetails.type === 'rain' || currentDetails.type === 'drizzle' ? 'bg-blue-500' :
              currentDetails.type === 'snow' ? 'bg-white' :
              currentDetails.type === 'thunder' ? 'bg-purple-600' : 'bg-slate-500'
            )} />

            <div className="flex justify-between items-start relative z-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-white mb-2">{location.name}</h2>
                <p className="text-slate-400 font-medium flex items-center gap-2">
                  {location.country.includes("Auto") ? "Your Location" : location.country}
                  {!isToday && (
                    <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-0.5 rounded-full">
                      Forecast for {new Date(weather.daily.time[selectedDayIndex]).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </p>
              </div>
              <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700/50 shadow-inner">
                <WeatherIcon type={currentDetails.type} className="w-8 h-8 text-white" />
              </div>
            </div>

            <div className="mt-16 md:mt-20 flex items-end justify-between relative z-10">
              <div>
                <div className="flex items-start">
                  <span className="text-8xl md:text-[8rem] font-light tracking-tighter leading-none -ml-2 text-white">
                    {currentTemp}
                  </span>
                  <span className="text-3xl md:text-4xl font-light text-slate-400 mt-2">&deg;</span>
                </div>
                <p className="text-xl md:text-2xl font-medium text-slate-300 mt-4 tracking-tight">
                  {currentDetails.label}
                </p>
              </div>
            </div>
          </section>

          {/* Details Sidebar */}
          <section className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-slate-900 rounded-[24px] p-6 shadow-sm border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-800 text-orange-400 flex items-center justify-center border border-slate-700/50">
                  <Thermometer className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Feels Like</p>
                  <p className="text-lg font-medium text-slate-200">{feelsLike}&deg;</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-[24px] p-6 shadow-sm border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-800 text-blue-400 flex items-center justify-center border border-slate-700/50">
                  {humidityIcon}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">{humidityLabel}</p>
                  <p className="text-lg font-medium text-slate-200">{humidity}%</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-[24px] p-6 shadow-sm border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-800 text-teal-400 flex items-center justify-center border border-slate-700/50">
                  <Wind className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Wind Max</p>
                  <p className="text-lg font-medium text-slate-200">{wind} <span className="text-sm font-normal text-slate-500">km/h</span></p>
                </div>
              </div>
            </div>
          </section>
        </motion.main>

        {/* 7-Day Forecast */}
        <section className="mt-12">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-6 px-2">7-Day Forecast</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {weather.daily.time.map((date, i) => {
              const dayDetails = getWeatherDetails(weather.daily.weather_code[i]);
              const d = new Date(date);
              const isTodayLoop = i === 0;
              const isSelected = selectedDayIndex === i;
              const dayName = isTodayLoop ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });

              return (
                <motion.button 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 + i * 0.05 }}
                  key={date}
                  onClick={() => setSelectedDayIndex(i)}
                  className={cn(
                    "rounded-[24px] p-5 flex flex-col items-center justify-between min-h-[140px] text-center transition-all duration-300 w-full border border-transparent cursor-pointer",
                    isSelected 
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20 transform scale-[1.02]" 
                      : "bg-slate-900 text-slate-300 hover:bg-slate-800 border-slate-800 hover:border-slate-700"
                  )}
                >
                  <p className={cn("text-sm font-medium", isSelected ? "text-blue-100" : "text-slate-400")}>
                    {dayName}
                  </p>
                  
                  <div className="py-3">
                    <WeatherIcon 
                      type={dayDetails.type} 
                      className={cn("w-7 h-7 mx-auto", isSelected ? "text-white" : "text-slate-300")} 
                    />
                  </div>

                  <div className="flex gap-2 items-center text-sm font-medium">
                    <span className={cn(isSelected ? "text-white" : "text-slate-200")}>
                      {Math.round(weather.daily.temperature_2m_max[i])}&deg;
                    </span>
                    <span className={isSelected ? "text-blue-200" : "text-slate-500"}>
                      {Math.round(weather.daily.temperature_2m_min[i])}&deg;
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

      </div>
    </div>
  );
}