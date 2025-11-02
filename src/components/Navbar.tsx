import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import arcLogo from "@/assets/arc-logo.png";

export const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 md:gap-3 group">
          <img src={arcLogo} alt="ARC Logo" className="h-8 w-8 md:h-10 md:w-10" />
          <span className="font-bold text-base md:text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent truncate">
            <span className="hidden sm:inline">Alpha Robotics Club</span>
            <span className="sm:hidden">ARC</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          <Link to="/auth">
            <Button variant="ghost" size="sm" className="text-sm md:text-base">Login</Button>
          </Link>
          <Link to="/auth">
            <Button size="sm" className="bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity text-sm md:text-base">
              <span className="hidden sm:inline">Get Started</span>
              <span className="sm:hidden">Start</span>
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
};
