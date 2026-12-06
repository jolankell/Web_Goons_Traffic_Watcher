import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

function MapClickHandler({ onPointSelected }) {
    useMapEvents({
        click(e) {
            onPointSelected(e.latlng);
        }
    });

    return null;
}

function ManageRoutes() {
    const [roads, setRoads] = useState([]);
    const [selectedPoint, setSelectedPoint] = useState(null);

    function deleteRoad(roadId) {
        roadId;
    }

    useEffect(() => {
        async function fetchRoads() {
            console.log('Fetching roads...');
            const { data, error } = await supabase
                .from("road")
                .select("*");
            console.log('Fetched roads:', data);

            if (error) {
                console.error('Error fetching roads:', error);
            } else {
                setRoads(data);
            }
            console.log('Finished fetching roads:');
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
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <MapClickHandler onPointSelected={setSelectedPoint} />
                        
                        {selectedPoint && (
                            <Marker position={selectedPoint} />
                        )}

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
                            value={selectedPoint?.lat.toFixed(6) ?? ""}
                            style={styles.sidebarInput}
                        />
                        <input
                            type="text"
                            placeholder="Longitude"
                            value={selectedPoint?.lng.toFixed(6) ?? ""}
                            style={styles.sidebarInput}
                        />
                        <button type="submit">Add Road</button>
                    </form>
                    <div className="current-roads" style={styles.currentRoads}>
                        <strong>Monitored Roads</strong>
                        {roads ? roads.map((road) => (
                            <div key={road.id} style={styles.roadItem}>
                                <div style={styles.roadInfo}>
                                    <strong>{road.name}</strong>
                                    <small style={styles.roadCoordinates}>
                                        {road.gps_point?.coordinates?.[1]?.toFixed(5)},
                                        {road.gps_point?.coordinates?.[0]?.toFixed(5)}
                                    </small>
                                </div>
                                <button onClick={() => deleteRoad(road.id)}>Delete</button>
                            </div>
                        )) : "loading..."}
                    </div>
                </div>
            </div>
        </div >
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
}