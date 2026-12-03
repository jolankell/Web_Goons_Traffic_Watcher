import { Button } from "react-bootstrap";
import Login from "./components/Login";
import Homepage from "./components/Homepage";
import SignUp from "./components/SignUp";
import ViewRoutes from "./components/ViewRoutes";
import ManageRoutes from "./components/ManageRoutes";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <h1>Traffic Tracker</h1>
      <p>Track your traffic easily</p>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Login />
              <p>...or sign up</p>
              <Button as={Link} to="/signup" variant="primary">
                Sign Up
              </Button>
            </>
          }
        />
        <Route path="/home" element={<Homepage />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/ViewRoutes" element={<ViewRoutes />}/>
        <Route path="/ManageRoutes" element={<ManageRoutes />}/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
