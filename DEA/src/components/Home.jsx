import SearchBar from './SearchBar'
import './Home.css'
import leaf from '../assets/leaf.png'

export default function Home() {
  return (
    <main className="home">
      <div className="home-hero">
        <section className="home-intro">
          <h1 className="home-title">
            Tracking democratic erosion in the United States.
          </h1>
          <p className="home-blurb">
            The Democratic Erosion Archive offers researchers and analysts a
            library of secondary sources on democratic erosion in the United
            States since January 20, 2025. All the sources come from established,
            standard-based outlets.
          </p>
        </section>

        <img className="home-leaf" src={leaf} alt="" />
      </div>

      <SearchBar />

      <section className="home-featured">
        <h1 className="home-featured-title">Featured</h1>
        {/* Featured articles go here */}
      </section>
    </main>
  )
}
