import { Link } from 'react-router-dom';
import { LogOut, MapPin, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-14 shrink-0 border-b hairline bg-surface px-4 flex items-center justify-between gap-3">
      <Link to="/" className="flex items-center gap-2.5 shrink-0">
        <span className="w-7 h-7 rounded-lg bg-accent text-accent-fg flex items-center justify-center">
          <MapPin size={16} strokeWidth={1.75} />
        </span>
        <span className="text-sm font-semibold tracking-tight text-ink">LiberMapsPH</span>
      </Link>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="h-9 w-9 rounded-lg border hairline bg-raised text-ink flex items-center justify-center hover:border-[var(--border-strong)] transition-colors"
        >
          {theme === 'light' ? <Moon size={16} strokeWidth={1.5} /> : <Sun size={16} strokeWidth={1.5} />}
        </button>

        {user ? (
          <>
            <span className="hidden sm:inline text-xs text-ink-2 px-2">{user.username}</span>
            <Link
              to="/libraries/new"
              className="h-9 px-3.5 rounded-lg bg-accent text-accent-fg text-xs font-medium flex items-center gap-1.5 hover:bg-accent-hover transition-colors"
            >
              <Plus size={14} strokeWidth={2} />
              Add library
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              aria-label="Log out"
              className="h-9 w-9 rounded-lg border hairline bg-raised text-ink-2 hover:text-ink flex items-center justify-center transition-colors"
            >
              <LogOut size={15} strokeWidth={1.5} />
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="h-9 px-3 rounded-lg text-xs font-medium text-ink-2 hover:text-ink flex items-center transition-colors"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="h-9 px-3.5 rounded-lg bg-accent text-accent-fg text-xs font-medium flex items-center hover:bg-accent-hover transition-colors"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
