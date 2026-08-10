import { NavLink, useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import isAuth, { userType } from "../lib/isAuth";
import { cn } from "../lib/utils";

const NavItem = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      cn(
        "rounded-full px-4 py-2 text-sm font-medium transition-colors",
        isActive ? "bg-marigold text-ink-600" : "text-parchment/80 hover:bg-white/10 hover:text-parchment"
      )
    }
  >
    {children}
  </NavLink>
);

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-ink">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 font-display text-xl font-medium text-parchment"
        >
          <Briefcase className="h-5 w-5 text-marigold" />
          HireHub
        </button>

        <div className="flex items-center gap-1">
          {isAuth() ? (
            userType() === "recruiter" ? (
              <>
                <NavItem to="/home">Home</NavItem>
                <NavItem to="/addjob">Add Jobs</NavItem>
                <NavItem to="/myjobs">My Jobs</NavItem>
                <NavItem to="/employees">Employees</NavItem>
                <NavItem to="/analytics">Analytics</NavItem>
                <NavItem to="/profile">Profile</NavItem>
                <NavItem to="/logout">Logout</NavItem>
              </>
            ) : (
              <>
                <NavItem to="/home">Home</NavItem>
                <NavItem to="/applications">Applications</NavItem>
                <NavItem to="/profile">Profile</NavItem>
                <NavItem to="/logout">Logout</NavItem>
              </>
            )
          ) : (
            <>
              <NavItem to="/login">Login</NavItem>
              <NavItem to="/signup">Signup</NavItem>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
