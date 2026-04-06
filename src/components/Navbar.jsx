import { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { theme, toggleTheme, role, setRole, toggleSidebar } = useApp();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between h-16 px-4 sm:px-6 bg-white dark:bg-card-dark border-b border-border dark:border-border-dark backdrop-blur-sm transition-colors duration-300">
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3">
        <button
          id="sidebar-toggle"
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-lg text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark hidden sm:block">
          Welcome back
        </h1>
      </div>

      {/* Right: role switcher + theme toggle */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Role switcher */}
        <div className="relative" ref={dropdownRef}>
          <button
            id="role-switcher"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-800 text-text-primary dark:text-text-primary-dark hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <span className={`w-2 h-2 rounded-full ${role === 'admin' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {role.charAt(0).toUpperCase() + role.slice(1)}
            <svg className={`w-4 h-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-40 rounded-xl bg-white dark:bg-gray-800 shadow-xl border border-border dark:border-border-dark overflow-hidden animate-in fade-in slide-in-from-top-2">
              {['viewer', 'admin'].map((r) => (
                <button
                  key={r}
                  id={`role-option-${r.toLowerCase()}`}
                  onClick={() => {
                    setRole(r);
                    setDropdownOpen(false);
                  }}
                  className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                    role === r
                      ? 'bg-accent/10 text-accent font-medium'
                      : 'text-text-primary dark:text-text-primary-dark hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${r === 'admin' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                  {role === r && (
                    <svg className="w-4 h-4 ml-auto text-accent" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          id="theme-toggle"
          onClick={toggleTheme}
          className="relative p-2 rounded-lg text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
