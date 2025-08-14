import { Link } from "wouter";

export function Header() {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-chart-line text-white text-sm"></i>
            </div>
            <Link href="/">
              <h1 className="text-xl font-bold text-slate-900 cursor-pointer">SiteCrackr</h1>
            </Link>
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">BETA</span>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-slate-600 hover:text-slate-900 transition-colors">
              Dashboard
            </Link>
            <Link href="/history" className="text-slate-600 hover:text-slate-900 transition-colors">
              History
            </Link>
            <a href="#" className="text-slate-600 hover:text-slate-900 transition-colors">Docs</a>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <i className="fab fa-github mr-2"></i>Sign In
            </button>
          </nav>
          <button className="md:hidden p-2">
            <i className="fas fa-bars text-slate-600"></i>
          </button>
        </div>
      </div>
    </header>
  );
}
