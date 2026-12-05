
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";

import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import { useAuth } from "./hooks/useLocalStorage";

import DashboardHome from "./pages/DashboardHome";
import Students from "./pages/Students";
import AddStudent from "./pages/AddStudent";
import StudentDetails from "./pages/StudentDetails";
import EditStudent from "./pages/EditStudent";
import StudentData from "./pages/StudentData";
import Courses from "./pages/Courses";
import AddCourse from "./pages/AddCourses";
import CourseDetails from "./pages/CourseDetails";
import EditCourse from "./pages/EditCourse";
import Batches from "./pages/Batches";
import AddBatch from "./pages/AddBatch";
import EditBatch from "./pages/EditBatch";
import Attendance from "./pages/Attendance";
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
      // Saare students course ke hisaab se - Student Data page
      {
        path: "student-data",
        element: <StudentData />,
      },
      // Kisi student par click karne par uski details ka page
      {
        path: "students/:id",
        element: <StudentDetails />,
      },
      // Edit button par click karne par alag page khulta hai
      {
        path: "students/:id/edit",
        element: <EditStudent />,
      },
      {
        path: "courses",
        element: <Courses />,
      },
      {
        path: "courses/add",
        element: <AddCourse />,
      },
      // Course par click karne par us course ke students
      {
        path: "courses/:id",
        element: <CourseDetails />,
      },
      // Course edit ka alag page
      {
        path: "courses/:id/edit",
        element: <EditCourse />,
      },
      {
        path: "batches",
        element: <Batches />,
      },
      {
        path: "batches/add",
        element: <AddBatch />,
      },
      // Batch edit ka alag page
      {
        path: "batches/:id/edit",
        element: <EditBatch />,
      },
      // Attendance - calendar se din chun kar Present / Absent mark karo
      {
        path: "attendance",
        element: <Attendance />,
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
