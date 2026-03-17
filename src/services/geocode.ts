// Global queue to handle API rate limits
let queue: Array<() => Promise<void>> = [];
let isProcessing = false;

// Simple memory cache to avoid fetching the same place multiple times
const cache: Record<string, { lat: number; lng: number } | null> = {};

const processQueue = async () => {
  if (isProcessing) return;
  isProcessing = true;

  while (queue.length > 0) {
    const task = queue.shift();
    if (task) {
      await task();
      // Photon is more generous, but we still use 600ms to be safe and polite
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }

  isProcessing = false;
};

export const geocodePlace = (
  place: string,
  biasLat?: number,
  biasLng?: number
): Promise<{ lat: number; lng: number } | null> => {
  return new Promise((resolve) => {
    // Check cache first
    if (cache[place] !== undefined) {
      resolve(cache[place]);
      return;
    }

    // Create a task for the queue
    const task = async () => {
      try {
        // Switch to Photon API (built on OSM) which is much more generous with rate limits
        // and doesn't usually require CORS proxying or strict 1-second delays.
        let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(place)}&limit=1`;
        if (biasLat && biasLng) {
          // Add a bounding box of roughly ~200km around the destination city to strictly forbid cross-country matches
          const minLon = biasLng - 2.0;
          const maxLon = biasLng + 2.0;
          const minLat = biasLat - 2.0;
          const maxLat = biasLat + 2.0;
          url += `&lat=${biasLat}&lon=${biasLng}&bbox=${minLon},${minLat},${maxLon},${maxLat}`;
        }
        const response = await fetch(url);

        if (!response.ok) {
          console.error(`Geocoding failed for ${place}: ${response.statusText}`);
          cache[place] = null;
          resolve(null);
          return;
        }

        let data = await response.json();

        // If no results, try a broader search by stripping common vague words
        if (!data || !data.features || data.features.length === 0) {
          const simplifiedPlace = place
            .replace(/\b(Hub|Brewery|Restaurant|Cafe|Bar|Nightlife|Shopping|Market|Street)\b/gi, "")
            .trim();
            
          if (simplifiedPlace !== place && simplifiedPlace.length > 2) {
             console.warn(`No exact match for "${place}", trying broader search: "${simplifiedPlace}"`);
              let retryUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(simplifiedPlace)}&limit=1`;
              if (biasLat && biasLng) {
                const minLon = biasLng - 2.0;
                const maxLon = biasLng + 2.0;
                const minLat = biasLat - 2.0;
                const maxLat = biasLat + 2.0;
                retryUrl += `&lat=${biasLat}&lon=${biasLng}&bbox=${minLon},${minLat},${maxLon},${maxLat}`;
              }
             const retryResponse = await fetch(retryUrl);
             if (retryResponse.ok) {
                data = await retryResponse.json();
             }
          }
        }

        if (data && data.features && data.features.length > 0) {
          // Photon returns coordinates as [lon, lat]
          const [lon, lat] = data.features[0].geometry.coordinates;
          const coords = {
            lat: lat,
            lng: lon,
          };
          cache[place] = coords;
          resolve(coords);
        } else {
          cache[place] = null;
          resolve(null);
        }
      } catch (error) {
        console.error(`Geocoding error for ${place}:`, error);
        cache[place] = null;
        resolve(null);
      }
    };

    // Add task to queue and start processing
    queue.push(task);
    processQueue();
  });
};
