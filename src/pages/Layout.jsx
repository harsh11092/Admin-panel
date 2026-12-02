import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Slidebar from "../components/Slidebar";

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      <Slidebar />
      <div className="flex-1 min-w-0">
        <Header />
        <Outlet />
      </div>
    </div>
  );
}