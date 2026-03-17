import TripForm from "./components/TripForm";
import ItineraryView from "./components/ItineraryView";
import axios from "axios";
import { useState } from "react";

function App() {
  const [loading, setLoading] = useState(false);
  const [trip, setTrip] = useState(null);

  const handleTripSubmit = async (values: any) => {
    try {
      setLoading(true);

      const response = await axios.post(
        "http://127.0.0.1:8000/api/plan-trip",
        values
        );

      setTrip(response.data); // store API response
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <TripForm onSubmit={handleTripSubmit} loading={loading} />
      {trip && <ItineraryView plan={trip} />} 
    </>
  );
}

export default App;