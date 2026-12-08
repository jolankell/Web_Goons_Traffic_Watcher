import { Link } from "react-router-dom";

export default function Homepage() {

    return (
        <>
            <br></br><p>How to use:</p>
            <ol className="homeInstructions">
                <li>Set up account/login</li>
                <li>Go to Manage Routes</li>
                <li>Select a point of a road to listen to</li>
                <li>Name and add the road</li>
                <li>Sit back, relax and well take care of the rest</li>
            </ol>
            <div className="homepage">
                <Link className="routeList" to="/ViewRoutes">
                    View Routes
                </Link>
                
                <Link className="routeManager" to="/ManageRoutes">
                    Manage Routes
                </Link>
            </div>
        </>
    );
}