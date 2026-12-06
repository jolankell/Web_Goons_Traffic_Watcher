import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function ViewRoutes() {
    const [routes, setRoutes] = useState(null);

    useEffect(() => {
        async function loadRoutes() {
            const { data: { user }, error: authError } = await supabase.auth.getUser();

            if (authError) throw authError;

            if (!user) {
                setRoutes([]);
                return;
            }

            const { data, error } = await supabase
                .from("profile_to_road")
                .select("road(id, name, gps_point, status)")
                .eq("profile_id", user.id);
            if (error) throw error;

            setRoutes((data ?? []).map(({ road }) => road).filter(Boolean));
        }

        loadRoutes();
    }, []);

    return (
        <>
            <h2>Your Routes</h2>
            {routes === null && <p role="status">Loading routes...</p>}

            {routes?.length === 0 && (
                <p>No routes added yet</p>
            )}

            {routes?.length > 0 && (
                <ul>
                    {routes.map((route) => {
                        const point = route.gps_point;
                        const coordinates = point?.coordinates;

                        return (
                            <li key={route.id}>
                                <h3>{route.name}</h3>
                                <p>Status: {route.status || "Unknown"}</p>
                                {Array.isArray(coordinates) && (
                                    <>
                                        <p>GPS point: {coordinates.join(", ")}</p>
                                        
                                        <a href={`https://www.google.com/maps?q=${coordinates[1]},${coordinates[0]}`} target="_blank" rel="noreferrer">
                                            View on map
                                        </a>
                                    </>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
