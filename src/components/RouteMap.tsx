import { MapContainer, TileLayer, Marker, Polyline, Tooltip } from "react-leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icons in react-leaflet
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

import { geocodePlace } from "../services/geocode";
import { fetchRoute } from "../services/routing";

interface Props {
  places: string[];
  destination?: string;
}

function RouteMap({ places, destination }: Props) {
  const [locations, setLocations] = useState<any[]>([]);
  const [routePath, setRoutePath] = useState<[number, number][]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchCoordinates = async () => {
      setIsLoading(true);
      const coords = [];

      // Step 1: Geocode the destination city itself to get a geographic bias point
      let biasLat: number | undefined;
      let biasLng: number | undefined;
      if (destination && isMounted) {
         const destLocation = await geocodePlace(`${destination}, India`);
         if (destLocation) {
             biasLat = destLocation.lat;
             biasLng = destLocation.lng;
         }
      }

      // Step 2: Geocode each specific place, geographically biased towards the destination city
      for (const place of places) {
        if (!isMounted) break;

        // We MUST append both the destination string and "India" so it strictly restricts to the city,
        // and ALSO use coordinate bias to handle any edge cases.
        const searchQuery = destination ? `${place}, ${destination}, India` : `${place}, India`;
        const location = await geocodePlace(searchQuery, biasLat, biasLng);
        
        if (location) {
          coords.push({
            name: place, // Keep original place name for the UI Label
            lat: location.lat,
            lng: location.lng
          });
        } else {
          console.warn(`No coordinates found or geocoding failed for ${place}`);
        }
      }

      if (isMounted) {
        setLocations(coords);
        
        // Fetch driving route if we have at least 2 points
        if (coords.length > 1) {
            const path = await fetchRoute(coords);
            if (path && isMounted) {
                setRoutePath(path);
            } else if (isMounted) {
                // Fallback to straight lines if routing fails
                setRoutePath(coords.map(c => [c.lat, c.lng] as [number, number]));
            }
        } else {
            setRoutePath([]);
        }

        setIsLoading(false);
      }
    };

    if (places && places.length > 0) {
      fetchCoordinates();
    } else {
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [places]);

  if (isLoading)
    return <p>Loading map for {places?.length || 0} places... please wait a few seconds.</p>;
  
  if (!places || places.length === 0) return null;

  const center =
    locations.length > 0
      ? [locations[0].lat, locations[0].lng]
      : [20.5937, 78.9629]; // Default to center of India

  const getGoogleMapsUrl = () => {
    if (locations.length === 0) return "";
    
    if (locations.length === 1) {
       return `https://www.google.com/maps/dir/?api=1&destination=${locations[0].lat},${locations[0].lng}`;
    }

    const origin = `${locations[0].lat},${locations[0].lng}`;
    const destination = `${locations[locations.length - 1].lat},${locations[locations.length - 1].lng}`;
    
    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
    
    if (locations.length > 2) {
      const waypoints = locations.slice(1, -1).map((l: any) => `${l.lat},${l.lng}`).join('|');
      url += `&waypoints=${waypoints}`;
    }
    
    url += `&travelmode=driving`;
    return url;
  };

  return (
    <div style={{ marginTop: "16px", marginBottom: "30px" }}>
      {locations.length > 0 && (
        <div style={{ marginBottom: "10px", textAlign: "right" }}>
          <a href={getGoogleMapsUrl()} target="_blank" rel="noopener noreferrer">
            <button
               style={{
                padding: "8px 14px",
                background: "#0F9D58", // Google Maps green
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "14px",
                boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
               }}
            >
               🚗 Get Driving Directions
            </button>
          </a>
        </div>
      )}
      {locations.length === 0 && (
        <p style={{ color: "#d9534f", fontStyle: "italic" }}>
          Could not find exact coordinates for these places on the map.
        </p>
      )}
      <MapContainer
        center={center as any}
        zoom={locations.length > 0 ? 12 : 5}
        style={{ height: "400px", width: "100%", borderRadius: "8px", zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {locations.map((loc, i) => (
          <Marker key={i} position={[loc.lat, loc.lng]}>
            <Tooltip permanent direction="top">
              {loc.name}
            </Tooltip>
          </Marker>
        ))}

        {routePath.length > 1 && (
          <Polyline
            positions={routePath}
            pathOptions={{ color: "blue", weight: 4, opacity: 0.7 }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default RouteMap;