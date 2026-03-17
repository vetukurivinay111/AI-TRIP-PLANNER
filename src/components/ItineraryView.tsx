import TripMap from "./TripMap";
import RouteMap from "./RouteMap";
interface Props {
  plan: any;
}

function ItineraryView({ plan }: Props) {
 const places =
  plan.daily_plan?.flatMap((day: any) => day.places) || [];

  return (
    <div>
      <h2>{plan.destination}</h2>
      <h3>Travel Route</h3>

      <RouteMap destination={plan.destination} places={places} />
      
      <p>{plan.overview}</p>

      <h3>Daily Plan</h3>
      {plan.daily_plan?.map((day: any, index: number) => (
        <div key={index} style={{ marginBottom: "30px" }}>
          <h4>Day {day.day}</h4>

          <ul>
            {day.places?.map((place: string, i: number) => (
              <li key={i}>{place}</li>
            ))}
          </ul>
          
          {day.places && day.places.length > 0 && (
            <RouteMap destination={plan.destination} places={day.places} />
          )}
        </div>
      ))}

     
<h3>Hotels</h3>

<div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
  {plan.hotels && plan.hotels.length > 0 ? (
    plan.hotels.map((hotel: any, i: number) => (
      <div
        key={i}
        style={{
          width: "260px",
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "10px",
          background: "#fff",
          color: "#000"
        }}
      >
        {hotel.thumbnail && (
          <img
            src={hotel.thumbnail}
            alt={hotel.name}
            style={{ width: "100%", borderRadius: "8px" }}
          />
        )}

        <h4>{hotel.name}</h4>

        {hotel.rating && <p>⭐ {hotel.rating}</p>}

        {hotel.price && <p>💰 {hotel.price}</p>}

        {hotel.link && (
          <a href={hotel.link} target="_blank" rel="noopener noreferrer">
            <button
              style={{
                padding: "8px 12px",
                background: "#007bff",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer"
              }}
            >
              View Hotel
            </button>
          </a>
        )}
      </div>
    ))
  ) : (
    <p>No hotels found.</p>
  )}
</div>

     <h3>Restaurants</h3>

<div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
  {plan.restaurants?.map((r: any, i: number) => (
    <div
      key={i}
      style={{
        width: "260px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        padding: "10px",
        background: "#fff",
        color: "#000"
      }}
    >
      <h4>{r.name}</h4>

      <p>⭐ {r.rating}</p>

      <p>{r.address}</p>
    </div>
  ))}
</div>

      {/* EVENTS */}
      <h3>Events</h3>
      <ul>
        {plan.events?.map((event: any, i: number) => (
          <li key={i}>
            <b>{event.title}</b> <br />
            {event.date}
          </li>
        ))}
      </ul>

      {/* TIPS */}
      <h3>Tips</h3>
      <ul>
        {plan.tips?.map((tip: string, i: number) => (
          <li key={i}>{tip}</li>
        ))}
      </ul>
    </div>
  );
}

export default ItineraryView;