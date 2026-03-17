// Define the basic coordinate type
interface Coordinate {
  lat: number;
  lng: number;
}

// Function to fetch route geometry from OSRM
export const fetchRoute = async (points: Coordinate[]): Promise<[number, number][] | null> => {
  if (points.length < 2) return null;

  try {
    // OSRM expects coordinates in lng,lat format joined by semicolons
    const coordinatesString = points
      .map((p) => `${p.lng},${p.lat}`)
      .join(';');

    // Use the public OSRM demonstration server
    // Note: The public server has usage limits. For production, a dedicated instance is recommended.
    const url = `https://router.project-osrm.org/route/v1/driving/${coordinatesString}?overview=full&geometries=geojson`;

    const response = await fetch(url);
    if (!response.ok) {
        console.error("OSRM routing failed:", response.statusText);
        return null;
    }

    const data = await response.json();

    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
        console.warn("OSRM returned no routes:", data.message);
        return null;
    }

    // The geometries=geojson parameter returns a GeoJSON LineString
    // where coordinates are an array of [lng, lat] arrays.
    // We need to convert them to Leaflet's [lat, lng] format.
    const routeGeometry = data.routes[0].geometry;
    if (routeGeometry && routeGeometry.coordinates) {
        const latLngs: [number, number][] = routeGeometry.coordinates.map(
           (coord: [number, number]) => [coord[1], coord[0]]
        );
        return latLngs;
    }

    return null;
  } catch (err) {
    console.error("Error fetching route from OSRM:", err);
    return null;
  }
};
