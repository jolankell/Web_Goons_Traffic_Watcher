import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

// These two components must be rendered inside MapContainer to access
// the Leaflet map instance. Neither renders its own UI.

/**
 * Listens for map clicks and passes the selected coordinates
 * to the parent component through a callback.
 *
 * @param {Function} onPointSelected - Callback receiving the clicked coordinates.
 */
function MapClickHandler({ onPointSelected }) {
  useMapEvents({
    click(e) {
      onPointSelected(e.latlng);
    },
  });

  return null;
}

/**
 * Pans the map to a new location whenever the selected point changes.
 *
 * @param {Object|null} point - Selected location containing lat and lng.
 */
function MapPositionUpdater({ point }) {
  const map = useMap();

  useEffect(() => {
    if (point) {
      map.panTo(point);
    }
  }, [point, map]);

  return null;
}

/**
 * Provides the interface for managing monitored road locations.
 * Supports selecting locations through an interactive map or
 * manually entering geographic coordinates.
 */
function ManageRoutes() {
  const [roads, setRoads] = useState([]);

  // Editable coordinate fields, stored as strings to allow empty input.
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");

  // The selected geographic location used by the map marker.
  const [selectedPoint, setSelectedPoint] = useState(null);

  async function addRoad() {
    //todo: validate inputs and insert
    return;
}

  /**
   * Removes a road from the current user's monitored roads.
   *
   * @param {number} roadId - Unique database ID of the road.
   */
  async function deleteRoad(roadId) {
    const { error } = await supabase
        .from("profile_to_road")
        .delete()
        .eq("id", roadId);

    if (error) {
      console.error("Error deleting road:", error);
    } else {
      setRoads((prevRoads) => prevRoads.filter((road) => road.id !== roadId));
    }
  }

  /**
   * Updates the selected map location and synchronizes
   * the coordinate input fields with that location.
   *
   * @param {Object} point - Leaflet location containing lat and lng.
   */
  function selectPoint(point) {
    setSelectedPoint(point);
    setLatitude(point.lat.toFixed(6));
    setLongitude(point.lng.toFixed(6));
  }

  /**
   * Validates manually entered coordinates and selects that location.
   * Displays an alert and leaves the selected point unchanged if invalid.
   */
  function goToPoint() {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      // Number() converts empty strings to zero, so check them separately.
      latitude === "" ||
      longitude === "" ||
      // Reject non-numeric and infinite values.
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      // Enforce valid geographic coordinate ranges.
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      alert("Invalid coordinates");
      return;
    }

    setSelectedPoint({ lat, lng });
  }

  useEffect(() => {
    /**
     * Retrieves visible road records from Supabase
     * and stores them in component state.
     */
    async function fetchRoads() {
      // Supabase RLS is intended to restrict results to the user's roads.
      const { data, error } = await supabase.from("road").select("*");

      if (error) {
        console.error("Error fetching roads:", error);
      } else {
        setRoads(data);
      }
    }

    fetchRoads();
  }, []);

  return (
    <div className="manage-routes">
      Manage Routes
      <div className="manage-layout" style={styles.layout}>
        <div className="manage-map" style={styles.map}>
          <MapContainer
            center={[47.6062, -122.3321]}
            zoom={12}
            style={{ height: "500px", width: "100%" }}
          >
            <TileLayer
              url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Synchronize the map and coordinate inputs in both directions. */}
            <MapClickHandler onPointSelected={selectPoint} />
            <MapPositionUpdater point={selectedPoint} />

            {selectedPoint && <Marker position={selectedPoint} />}
          </MapContainer>
        </div>
        <div className="manage-sidebar" style={styles.sidebar}>
          <form style={styles.sidebarForm}>
            <strong>Add a road</strong>
            <input
              type="text"
              placeholder="Road name"
              style={styles.sidebarInput}
            />
            <input
              type="text"
              placeholder="Latitude"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              style={styles.sidebarInput}
            />
            <input
              type="text"
              placeholder="Longitude"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              style={styles.sidebarInput}
            />
            <div style={styles.mapButtons}>
              <button type="button" onClick={goToPoint} style={styles.button}>
                Go to Point &nbsp; &rarr;
              </button>
              <button type="submit" style={styles.button}>
                Add Road &nbsp; &#43;
              </button>
            </div>
          </form>
          <div className="current-roads" style={styles.currentRoads}>
            <strong>Monitored Roads</strong>
            {roads
              ? roads.map((road) => (
                  <div key={road.id} style={styles.roadItem}>
                    <div style={styles.roadInfo}>
                      <strong>{road.name}</strong>
                      <small style={styles.roadCoordinates}>
                        {/* GeoJSON stores coordinates as [longitude, latitude].
                            Display them in the conventional latitude, longitude order.
                            Optional chaining handles missing GPS data. */}
                        {road.gps_point?.coordinates?.[1]?.toFixed(5)},
                        {road.gps_point?.coordinates?.[0]?.toFixed(5)}
                      </small>
                    </div>
                    <button
                      onClick={() => deleteRoad(road.id)}
                      style={styles.deleteButton}
                    >
                      Delete
                    </button>
                  </div>
                ))
              : "loading..."}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManageRoutes;

const styles = {
  sidebar: {
    border: "1px solid red",
    padding: "10px",
    width: "300px",
  },
  sidebarForm: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  sidebarInput: {
    padding: "5px",
    border: "1px solid #ccc",
    borderRadius: "3px",
  },
  layout: {
    display: "flex",
    gap: "20px",
    padding: "20px",
    flexWrap: "wrap",
  },
  map: {
    flex: "1 1 400px",
    minWidth: 0,
  },
  currentRoads: {
    marginTop: "20px",
  },
  strong: {
    fontWeight: "bold",
  },
  roadItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    padding: "10px 0",
    borderBottom: "1px solid #ddd",
  },
  roadInfo: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
  },
  roadCoordinates: {
    color: "gray",
    fontSize: "12px",
  },
  mapButtons: {
    display: "flex",
    justifyContent: "space-evenly",
    gap: "10px",
  },
  button: {
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#007BFF",
    color: "white",
    borderRadius: "5px",
    cursor: "pointer",
    padding: "5px 10px",
    border: "none",
  },
  deleteButton: {
    backgroundColor: "#FF4136",
    color: "white",
    borderRadius: "5px",
    cursor: "pointer",
    padding: "5px 10px",
    border: "none",
  },
};
