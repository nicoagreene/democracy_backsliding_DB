import logo from '../assets/logo_c.png'
import './Header.css'

function HeaderButton({ title, onClick }) {
  return (
    <h1 className="header-item">
      <button className="header-btn" onClick={onClick}>
        {title}
      </button>
    </h1>
  )
}

export default function Header() {
  return (
    <header className="site-header">
      <img src={logo} alt="Logo" className="header-logo" />
      <nav className="header-nav">
        <HeaderButton title="Browse" />
        <HeaderButton title="About" />
        <HeaderButton title="Contact" />
      </nav>
    </header>
  )
}
