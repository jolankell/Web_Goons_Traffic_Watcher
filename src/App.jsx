import { Button, Card, Nav, Navbar } from "react-bootstrap";
import Login from "./components/Login";
import Homepage from "./components/Homepage";
import SignUp from "./components/SignUp";
import ViewRoutes from "./components/ViewRoutes";
import ManageRoutes from "./components/ManageRoutes";
import {
  BrowserRouter,
  Link,
  useNavigate,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import "./App.css";
import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

function AppContent() {
  const { pathname } = useLocation();
  const showNav = ["/home", "/ViewRoutes", "/ManageRoutes"].includes(pathname); // Showing navbar only on certain pages
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [name, setName] = useState("User");

  const handleSignOut = async () => {
    setIsSigningOut(true);

    try {
      const { error } = await supabase.auth.signOut();
      if(error) {
        alert(error.message);
        return;
      }
      navigate("/", { replace: true });
    }
    catch(error) {
      alert(error.message);
    } 
    finally {
      setIsSigningOut(false);
    }
  };

  useEffect(() => {
    async function getName() {
      if(pathname != "/signup") {
        const {data: {user: userAuth}} = await supabase.auth.getUser();
        if (!userAuth) {
          navigate("/", { replace: true });
          return;
        }

        const { data: userName, error: userNameError} = await supabase
        .from("profile")
        .select("first_name")
        .maybeSingle();

        if(userNameError) {
          console.log(userNameError.message);
        }
        else if(userName) {
          setName(userName.first_name);
        }
        else {
          setName("Unknown User");
        }
      }
    }
    getName();
  }, [navigate]);

  return (
    <>
      {showNav && (
        <Navbar expand="lg" variant="dark" className="app-navbar">
          <Nav className="app-nav">
            <Nav.Link as={Link} to="/home">
              Home
            </Nav.Link>
            <Nav.Link as={Link} to="/ViewRoutes">
              View Routes
            </Nav.Link>
            <Nav.Link as={Link} to="/ManageRoutes">
              Manage Routes
            </Nav.Link>
            <Nav.Link className="sign-out" onClick={handleSignOut} disabled={isSigningOut}>
                {isSigningOut ? "Signing out..." : "Sign out"}
            </Nav.Link>
          </Nav>
          <p className="user-welcome">Welcome {name ? `${name}` : "User"}</p>
        </Navbar>
      )}
      <h1>Traffic Tracker</h1>
      <p>Let us worry about your traffic</p>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Card className="auth-card">
                <Login />
                <div className="signup-prompt">
                  <p>New to Traffic Tracker?</p>
                  <Button as={Link} to="/signup" variant="primary">
                    Sign Up
                  </Button>
                </div>
              </Card>
            </>
          }
        />
        <Route path="/home" element={<Homepage />} />
        <Route
          path="/signup"
          element={
            <Card className="auth-card">
              <SignUp />
            </Card>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/ViewRoutes" element={<ViewRoutes />} />
        <Route path="/ManageRoutes" element={<ManageRoutes />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
