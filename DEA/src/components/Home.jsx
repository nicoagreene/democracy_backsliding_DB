import './Home.css'

export default function Home() {
  return (
    <main className="home">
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

      <input
        type="search"
        className="home-search"
        placeholder="search for articles"
        aria-label="Search for articles"
      />

      <section className="home-featured">
        <h1 className="home-featured-title">Featured</h1>
        {/* Featured articles go here */}
      </section>
    </main>
  )
}
