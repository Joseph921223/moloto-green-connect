
import { useState } from 'react'
import './App.css'


import Register from './components/Register'
import Login from './components/Login'
import CustomerDashboard from './components/CustomerDashboard'
import WasteCollectionRequest from './components/WasteCollectionRequest'
import RecyclingRequest from './components/RecyclingRequest'
import MyRequests from './components/MyRequests'
import AdminDashboard from './components/AdminDashboard'
import CommunityCleanupRequest from './components/CommunityCleanupRequest'

function App() {
  const [showRegister, setShowRegister] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const [showWasteRequest, setShowWasteRequest] = useState(false)
  const [showRecyclingRequest, setShowRecyclingRequest] = useState(false)
  const [showMyRequests, setShowMyRequests] = useState(false)
  const [showCleanupRequest, setShowCleanupRequest] = useState(false)

  function handleLogout() {
    sessionStorage.removeItem('mgc_access_token')
    setCurrentUser(null)
    setShowWasteRequest(false)
    setShowRecyclingRequest(false)
    setShowMyRequests(false)
    setShowCleanupRequest(false)
  }

  if (showLogin) {
    return (
      <Login
        onBack={() => setShowLogin(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user)
          setShowLogin(false)
        }}
      />
    )
  }

  if (showRegister) {
    return <Register onBack={() => setShowRegister(false)} />
  }

  if (currentUser && showWasteRequest) {
    return (
      <WasteCollectionRequest
        user={currentUser}
        onBack={() => setShowWasteRequest(false)}
      />
    )
  }

  if (currentUser && showRecyclingRequest) {
    return (
      <RecyclingRequest
        user={currentUser}
        onBack={() => setShowRecyclingRequest(false)}
      />
    )
  }
  if (currentUser && showCleanupRequest) {
  return (
    <CommunityCleanupRequest
      user={currentUser}
      onBack={() => setShowCleanupRequest(false)}
    />
  )
}

  if (currentUser && showMyRequests) {
    return (
      <MyRequests
        onBack={() => setShowMyRequests(false)}
      />
    )
  }

  if (currentUser?.role === 'admin') {
    return (
      <AdminDashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    )
  }

  if (currentUser?.role === 'customer') {
    return (
      <CustomerDashboard
        user={currentUser}
        onLogout={handleLogout}
        onWasteRequest={() => setShowWasteRequest(true)}
        onRecyclingRequest={() => setShowRecyclingRequest(true)}
onCleanupRequest={() => setShowCleanupRequest(true)}
onViewRequests={() => setShowMyRequests(true)}
      />
    )
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">♻</div>
          <div>
            <h2>Moloto Green Connect</h2>
            <span>Cleaner communities, better future</span>
          </div>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
        </nav>

        <div className="nav-buttons">
          <button
            className="login-button"
            onClick={() => setShowLogin(true)}
          >
            Log in
          </button>

          <button
            className="register-button"
            onClick={() => setShowRegister(true)}
          >
            Register
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="tagline">
              WELCOME TO MOLOTO GREEN CONNECT
            </span>

            <h1>
              A Cleaner Moloto
              <span> Starts With Us.</span>
            </h1>

            <p>
              Connecting households, businesses and communities through
              responsible waste collection and recycling.
            </p>

            <div className="hero-buttons">
              <button
                className="register-button"
                onClick={() => setShowRegister(true)}
              >
                Get Started
              </button>

              <button className="learn-button">
                Learn More
              </button>
            </div>

            <div className="hero-note">
              ♻ Together we can build a cleaner community.
            </div>
          </div>

          <div className="hero-illustration">
            <div className="circle">
              <span>♻</span>
            </div>

            <div className="floating-card">
              <strong>Our mission</strong>
              <p>Reduce waste. Protect our environment.</p>
            </div>
          </div>
        </section>

        <section className="services-section" id="services">
          <div className="section-heading">
            <span>WHAT WE DO</span>
            <h2>Our Community Services</h2>
            <p>Simple ways to keep our community cleaner.</p>
          </div>

          <div className="service-grid">
            <article className="service-card">
              <div className="service-icon">🏠</div>
              <h3>Household Collection</h3>
              <p>Submit household waste collection requests.</p>
            </article>

            <article className="service-card">
              <div className="service-icon">🏪</div>
              <h3>Business Collection</h3>
              <p>Request waste collection for your business.</p>
            </article>

            <article className="service-card">
              <div className="service-icon">♻️</div>
              <h3>Recycling</h3>
              <p>Arrange collection of accepted recyclable materials.</p>
            </article>

            <article className="service-card">
              <div className="service-icon">🌍</div>
              <h3>Community Clean-ups</h3>
              <p>Submit ideas for community clean-up activities.</p>
            </article>
          </div>
        </section>

        <section className="about-section" id="about">
          <h2>Working Together for a Cleaner Moloto</h2>
          <p>
            Moloto Green Connect is a community-focused digital platform
            designed to connect residents and businesses with waste
            collection, recycling and community clean-up services.
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 Moloto Green Connect. All rights reserved.</p>
        <p>Building cleaner communities together.</p>
      </footer>
    </div>
  )
}

export default App
