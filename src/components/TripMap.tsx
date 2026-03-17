import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
<MapView tripPlan={tripPlan} />

interface Props {
  lat: number;
  lng: number;
}

function TripMap({ lat, lng }: Props) {
  if (!lat || !lng) return null;

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={12}
      style={{ height: "400px", width: "100%" }}
    >
      <TileLayer
        attribution="OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Marker position={[lat, lng]}>
        <Popup>Destination</Popup>
      </Marker>
    </MapContainer>
  );
}

export default TripMap;