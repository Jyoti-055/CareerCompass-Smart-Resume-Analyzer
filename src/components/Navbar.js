import { Link } from "react-router-dom";

/** Top navigation bar showing context-aware auth and app links. */
export default function Navbar({ user, onLogout }) {
  return (
    <nav className="bg-yellow-400 text-gray-800 p-4 flex justify-between items-center shadow-lg">
      <Link to="/" className="font-bold text-2xl">
        CareerCompass
      </Link>
      <div className="flex items-center space-x-4">
        <Link to="/" className="hover:font-bold">
          Home
        </Link>
        {!user && (
          <Link to="/login" className="hover:font-bold">
            Login/Register
          </Link>
        )}
        {user && (
          <>
            <Link to="/dashboard" className="hover:font-bold">
              Dashboard
            </Link>
            <Link to="/analyzer" className="hover:font-bold">
              Analyzer
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="bg-gray-900 text-yellow-300 px-3 py-1 rounded text-sm font-semibold hover:bg-gray-800"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
