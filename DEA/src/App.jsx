import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="header">
        <headerButton title="Browse"/>
      </section>
    </>
  )
}

export default App


function headerButton({title, buttonClick}){
  return <button
          className="square"
          onClick={buttonClick}
          >{title}
          </button>
}