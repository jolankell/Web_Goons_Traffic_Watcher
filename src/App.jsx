import { Button, Card, Nav, Navbar } from "react-bootstrap";
import Login from "./components/Login";
import Homepage from "./components/Homepage";
import SignUp from "./components/SignUp";
import ViewRoutes from "./components/ViewRoutes";
import ManageRoutes from "./components/ManageRoutes";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import "./App.css";

function AppContent() {
  const { pathname } = useLocation();
  const showNav = ["/home", "/ViewRoutes", "/ManageRoutes"].includes(pathname); // Showing navbar only on certain pages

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
          </Nav>
        </Navbar>
      )}
      <h1>Traffic Tracker</h1>
      <p>Track your traffic easily</p>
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
