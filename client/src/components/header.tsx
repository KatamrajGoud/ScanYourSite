import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export function Header() {
  const [location] = useLocation();

  return (
    <header className="w-full bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:shadow-lg transition-all duration-200">
              <i className="fas fa-search text-white text-sm"></i>
            </div>
            <span className="text-xl font-semibold text-slate-900 tracking-tight">
              SiteCrackr
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/dashboard"
              className={`text-sm font-medium transition-colors duration-200 hover:text-blue-600 ${
                location === "/dashboard" 
                  ? "text-blue-600 font-semibold" 
                  : "text-slate-600"
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/features"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors duration-200"
            >
              Features
            </Link>
            <Link
              to="/pricing"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors duration-200"
            >
              Pricing
            </Link>
          </nav>

          {/* Sign In Button */}
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-slate-600 hover:text-blue-600 font-medium"
            >
              Sign In
            </Button>
            <Button 
              size="sm" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium swiss-shadow transition-all duration-200 hover:swiss-shadow-lg"
            >
              Get Started
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="md:hidden p-2"
          >
            <i className="fas fa-bars text-slate-600"></i>
          </Button>
        </div>
      </div>
    </header>
  );
}
