import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

function ManageRoutes() {
    const [roads, setRoads] = useState([]);

    useEffect(() => {
        async function fetchRoads() {
            const { data, error } = await supabase
                .from("road")
                .select("*");
                
            if (error) {
                console.error('Error fetching roads:', error);
            } else {
                setRoads(data);
            }
        }

        fetchRoads();
    }, []);

    return (
        <div className="manage-routes">
            Manage Routes
            <div className="manage-layout">
                <div className="manage-map">
                    <MapContainer
                        center={[47.6062, -122.3321]}
                        zoom={12}
                        style={{ height: "500px", width: "100%" }}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                    </MapContainer>
                </div>
                <div className="manage-sidebar" style={styles.sidebar}>
                    <form style={styles.sidebarForm}>
                        Add a road
                        <input type="text" placeholder="Road name" style={styles.sidebarInput} />
                        <input type="text" placeholder="Latitude" style={styles.sidebarInput} />
                        <input type="text" placeholder="Longitude" style={styles.sidebarInput} />
                    </form>
                    <div classname="current-roads">
                        Monitored Roads
                        {roads.map((road, index) => (
                            <div>
                                {road.name} 
                                <button onClick={() => {
                                    // Remove the road from the list
                                    const newRoads = [...roads];
                                    newRoads.splice(index, 1);
                                    setRoads(newRoads);
                                }}>
                                    Delete
                                </button>
                            </div>
                        ))}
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
    }
}