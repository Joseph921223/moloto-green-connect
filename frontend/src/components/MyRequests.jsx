
import { useEffect, useState } from 'react'
import './MyRequests.css'
import API_BASE_URL from '../api'

function MyRequests({ onBack }) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchRequests = async () => {
    setLoading(true)
    setError('')

    try {
      const token = sessionStorage.getItem('mgc_access_token')

      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const response = await fetch(
        `${API_BASE_URL}/api/v1/service-requests`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Could not load your requests.'
        )
      }

      setRequests(data.requests || [])
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
  }, [])

  const formatDate = (date) => {
    if (!date) return 'Not specified'

    return new Date(date).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const getStatusClass = (status) => {
    return `status-${status?.toLowerCase().replace('_', '-') || 'pending'}`
  }

  return (
    <div className="my-requests-page">
      <header className="my-requests-header">
        <h2>Moloto Green Connect</h2>
        <button onClick={onBack}>Back to Dashboard</button>
      </header>

      <main className="my-requests-content">
        <div className="my-requests-heading">
          <div>
            <span className="section-label">CUSTOMER ACCOUNT</span>
            <h1>My Requests</h1>
            <p>Track your waste collection and community service requests.</p>
          </div>

          <button
            className="refresh-button"
            onClick={fetchRequests}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh Requests'}
          </button>
        </div>

        {loading && (
          <p className="requests-message">Loading your requests...</p>
        )}

        {error && (
          <div className="requests-error">
            <p>{error}</p>
            <button onClick={fetchRequests}>Try Again</button>
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="empty-requests">
            <h2>No requests yet</h2>
            <p>You have not submitted any service requests.</p>
          </div>
        )}

        {!loading && !error && requests.length > 0 && (
          <>
            <div className="request-count">
              You have submitted {requests.length} request(s).
            </div>

            <div className="requests-list">
              {requests.map((item) => (
                <article className="request-card" key={item.id}>
                  <div className="request-card-top">
                    <div>
                      <span className="request-reference-label">
                        REFERENCE NUMBER
                      </span>
                      <h3>{item.reference_number}</h3>
                    </div>

                    <span className={`request-status ${getStatusClass(item.status)}`}>
                      {item.status?.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="request-details">
                    <div>
                      <span>Service</span>
                      <strong>{item.service_type || 'Not specified'}</strong>
                    </div>

                    <div>
                      <span>Collection Area</span>
                      <strong>{item.service_area || 'Not specified'}</strong>
                    </div>

                    <div>
                      <span>Preferred Date</span>
                      <strong>{formatDate(item.preferred_date)}</strong>
                    </div>

                    <div>
                      <span>Date Submitted</span>
                      <strong>{formatDate(item.created_at)}</strong>
                    </div>
                  </div>

                  {item.address && (
                    <p className="request-address">
                      <strong>Address:</strong> {item.address}
                    </p>
                  )}

                  {item.description && (
                    <p className="request-description">
                      {item.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default MyRequests
