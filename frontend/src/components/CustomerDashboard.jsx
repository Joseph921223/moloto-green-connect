
import './CustomerDashboard.css'

function CustomerDashboard({
  user,
  onLogout,
  onWasteRequest,
  onRecyclingRequest,
  onCleanupRequest,
  onViewRequests,
}) {
  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h2>Moloto Green Connect</h2>

        <button
          className="dashboard-logout"
          onClick={onLogout}
        >
          Log Out
        </button>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-welcome">
          <span>MY DASHBOARD</span>
          <h1>Welcome, {user.full_name}!</h1>

          <p>
            Manage your waste collection services
            and help keep our community clean.
          </p>

          <p>Account type: {user.customer_type}</p>
        </section>

        <section className="dashboard-services">
          <h2>Our Services</h2>

          <div className="dashboard-grid">

            <div className="dashboard-card">
              <h3>Waste Collection</h3>
              <p>Request household or business waste collection.</p>

              <button onClick={onWasteRequest}>
                Request Collection
              </button>
            </div>

            <div className="dashboard-card">
              <h3>Recycling</h3>
              <p>Request collection of recyclable materials.</p>

              <button onClick={onRecyclingRequest}>
                Request Recycling
              </button>
            </div>

            <div className="dashboard-card">
              <h3>Community Clean-up</h3>
              <p>Suggest a clean-up in your community.</p>

              <button onClick={onCleanupRequest}>
                Request Clean-up
              </button>
            </div>

            <div className="dashboard-card">
              <h3>My Requests</h3>
              <p>View and track your service requests.</p>

              <button onClick={onViewRequests}>
                View My Requests
              </button>
            </div>

          </div>
        </section>
      </main>
    </div>
  )
}

export default CustomerDashboard
