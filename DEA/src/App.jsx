import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header'
import Home from './components/Home'
import Browse from './components/Browse'
import About from './components/About'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      {/*<nav>
        <Link to="/">Home</Link> | {" "}
        <Link to="/browse">Browse</Link> 
        <Link to="/about">About</Link>
      </nav>*/}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  );
}

/*
export default function App() {
  return (
    <div className="page">
      <Header />
      <Home />
    </div>
  )
}
*/
