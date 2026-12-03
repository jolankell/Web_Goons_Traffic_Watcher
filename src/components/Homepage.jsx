import { useState } from "react";
import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Homepage() {
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState("");
    const [isSigningOut, setIsSigningOut] = useState(false);

    const handleSignOut = async () => {
        setErrorMessage("");
        setIsSigningOut(true);

        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                setErrorMessage(error.message);
                return;
            }

            navigate("/", { replace: true });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to sign out. Please try again.",
            );
        } finally {
            setIsSigningOut(false);
        }
    };

    return (
        <>
            <div className="homepage">
                <Link className="routeList" to="/ViewRoutes">
                    View Routes
                </Link>
                
                <Link className="routeManager" to="/ManageRoutes">
                    Manage Routes
                </Link>
            </div>

            <Button className="signOut" onClick={handleSignOut} disabled={isSigningOut}>
                {isSigningOut ? "Signing out..." : "Sign out"}
            </Button>
            {errorMessage && <p role="alert">{errorMessage}</p>}
        </>
    );
}