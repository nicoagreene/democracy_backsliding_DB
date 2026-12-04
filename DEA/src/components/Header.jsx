import { Link } from 'react-router-dom'
import logo from '../assets/logo_c.png'
import './Header.css'

function HeaderButton({ title, path}) {
  return (
    <h1 className="header-item">
      <Link className="header-btn" to={path}>
        {title}
      </Link>
    </h1>
  )
}

export default function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="header-logo-link" aria-label="Go to home page">
        <img src={logo} alt="Logo" className="header-logo" />
      </Link>
      <nav className="header-nav">
        <HeaderButton title="Browse" path="/browse" />
        <HeaderButton title="About" path="/about" />
        <HeaderButton title="Contact" path="/" /> {/*Contact just takes you back to home now*/}
      </nav>
    </header>
  )
}
