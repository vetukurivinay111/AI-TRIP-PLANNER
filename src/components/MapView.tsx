import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function MapView({ placeNames = [] }) {
  const [places, setPlaces] = useState([]);

  async function getCoordinates(place) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`
      );
      const data = await response.json();

      if (data.length > 0) {
        return {
          name: place,
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        };
      }
    } catch (error) {
      console.error("Geocoding error:", error);
    }
    return null;
  }

  useEffect(() => {
    async function fetchPlaces() {
      if (!placeNames.length) {
        setPlaces([]);
        return;
      }

      const results = await Promise.all(placeNames.map((place) => getCoordinates(place)));
      setPlaces(results.filter(Boolean));
    }

    fetchPlaces();
  }, [placeNames]);

  const positions = places.map((p) => [p.lat, p.lng]);

  return (
    <MapContainer
      center={positions.length ? positions[0] : [20.5937, 78.9629]}
      zoom={positions.length ? 11 : 5}
      style={{ height: "450px", width: "100%" }}
    >
      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {places.map((place, index) => (
        <Marker key={index} position={[place.lat, place.lng]}>
          <Popup>{place.name}</Popup>
        </Marker>
      ))}

      {positions.length > 1 && <Polyline positions={positions} />}
    </MapContainer>
  );
}