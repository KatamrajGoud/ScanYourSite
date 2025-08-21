export function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                <i className="fas fa-search text-white text-lg"></i>
              </div>
              <h3 className="text-2xl font-bold text-slate-900">SiteCrackr</h3>
            </div>
            <p className="text-slate-600 mb-8 max-w-md font-light leading-relaxed">
              AI-powered website analysis that delivers comprehensive bug reports 
              and actionable insights to improve your web presence.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-white rounded-xl flex items-center justify-center swiss-shadow hover:swiss-shadow-lg transition-all duration-200 text-slate-600 hover:text-blue-600">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="w-10 h-10 bg-white rounded-xl flex items-center justify-center swiss-shadow hover:swiss-shadow-lg transition-all duration-200 text-slate-600 hover:text-blue-600">
                <i className="fab fa-github"></i>
              </a>
              <a href="#" className="w-10 h-10 bg-white rounded-xl flex items-center justify-center swiss-shadow hover:swiss-shadow-lg transition-all duration-200 text-slate-600 hover:text-blue-600">
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-slate-900 mb-6 text-lg">Product</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">Features</a></li>
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">Pricing</a></li>
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">API Docs</a></li>
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">Integrations</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-slate-900 mb-6 text-lg">Company</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">About</a></li>
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">Blog</a></li>
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">Contact</a></li>
              <li><a href="#" className="text-slate-600 hover:text-blue-600 transition-colors duration-200 font-light">Privacy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-200 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 font-light">
            © 2025 SiteCrackr. All rights reserved.
          </p>
          <p className="text-slate-500 font-light mt-4 md:mt-0">
            Built with precision and care
          </p>
        </div>
      </div>
    </footer>
  );
}