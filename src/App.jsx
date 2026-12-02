
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";

import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import { useAuth } from "./hooks/useLocalStorage";

import DashboardHome from "./pages/DashboardHome";
import Students from "./pages/Students";
import AddStudent from "./pages/AddStudent";
import Courses from "./pages/Courses";
import AddCourse from "./pages/AddCourses";
import Batches from "./pages/Batches";
import AddBatch from "./pages/AddBatch";
import Settings from "./pages/Settings";

// Login protection
function ProtectedRoute({ children }) {
  //yha data get ho rha jis ke vaja se login ho rha ha
  const isLoggedIn = useAuth();

  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

const router = createBrowserRouter([
  // Login page - no sidebar
  {
    path: "/login",
    element: <Login />,
  },

  // Admin panel - protected routes
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <DashboardHome />,
      },
      {
        path: "students",
        element: <Students />,
      },
      {
        path: "students/add",
        element: <AddStudent />,
      },
      {
        path: "courses",
        element: <Courses />,
      },
      {
        path: "courses/add",
        element: <AddCourse />,
      },
      {
        path: "batches",
        element: <Batches />,
      },
      {
        path: "batches/add",
        element: <AddBatch />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
    ],
  },

  // Default route
  {
    path: "*",
    element: <Navigate to="/login" replace />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
