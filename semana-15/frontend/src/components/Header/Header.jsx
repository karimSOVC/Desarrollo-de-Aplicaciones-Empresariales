import { Link, NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth.js'
import { useCart } from '../../hooks/useCart.js'
import './Header.css'

// Top bar: cinema name, navigation, favorites, cart counter and the user.
// The cart and the user come from the shared state, not from props.
function Header({ cinemaName, favoriteCount }) {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const favoritesText = favoriteCount === 1 ? 'favorita' : 'favoritas'

  function handleLogout() {
    logout()
    toast('Cerraste sesión', { icon: '👋' })
    navigate('/tienda')
  }

  return (
    <header className="header">
      <Link className="header-logo" to="/">
        {cinemaName}
      </Link>
      <nav className="header-nav">
        <a href="/#home">Inicio</a>
        <a href="/#billboard">Cartelera</a>
        <NavLink to="/tienda" end>Tienda</NavLink>
        <NavLink to="/mis-pedidos">Mis pedidos</NavLink>
      </nav>
      <div className="header-right">
        <a className="pill header-favorites" href="/#billboard" aria-label={`${favoriteCount} películas favoritas`}>
          ★ {favoriteCount} {favoritesText}
        </a>
        <NavLink className="pill header-cart" to="/carrito" aria-label={`Carrito con ${count} productos`}>
          🛒 Carrito <span className="header-cart-count">{count}</span>
        </NavLink>
        {user ? (
          <div className="header-user">
            <span className="header-user-name">
              Hola, <strong>{user.first_name || user.username}</strong>
            </span>
            <button type="button" className="header-logout" onClick={handleLogout}>
              Salir
            </button>
          </div>
        ) : (
          <NavLink className="header-login" to="/ingresar">
            Ingresar
          </NavLink>
        )}
      </div>
    </header>
  )
}

export default Header
