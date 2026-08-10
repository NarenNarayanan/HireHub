import { useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { SetPopupContext } from "../App";

const Logout = () => {
  const setPopup = useContext(SetPopupContext);
  const [done, setDone] = useState(false);

  useEffect(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("type");
    setPopup({ open: true, severity: "success", message: "Logged out successfully" });
    setDone(true);
  }, []);

  if (!done) return null;
  return <Navigate to="/login" replace />;
};

export default Logout;
