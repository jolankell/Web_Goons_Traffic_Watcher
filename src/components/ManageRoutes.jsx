import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

function ManageRoutes() {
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
                <div className="manage-sidebar">

                </div>
            </div>
        </div>
    );
}

export default ManageRoutes;