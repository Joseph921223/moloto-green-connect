
import { useEffect, useState } from 'react'
import './AdminDashboard.css'
import API_BASE_URL from '../api'

function AdminDashboard({ user, onLogout }) {
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updating, setUpdating] = useState('')
  const [rejectionReasons, setRejectionReasons] = useState({})

  const fetchRequests = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const token = sessionStorage.getItem('mgc_access_token')

      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const query = filter === 'all'
        ? ''
        : `?status=${encodeURIComponent(filter)}`

      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/service-requests${query}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load service requests.')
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
  }, [filter])

  const updateStatus = async (reference, newStatus) => {
    const note = rejectionReasons[reference]?.trim() || ''

    if (newStatus === 'rejected' && !note) {
      setError('Please enter a reason before rejecting this request.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to change this request to ${newStatus.replace('_', ' ')}?`
    )

    if (!confirmed) return

    setUpdating(reference)
    setError('')
    setMessage('')

    try {
      const token = sessionStorage.getItem('mgc_access_token')

      const response = await fetch(
        `${API_BASE_URL}/api/v1/admin/service-requests/${encodeURIComponent(reference)}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
            note: newStatus === 'rejected' ? note : null,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update request status.')
      }

      setMessage(`${reference} has been updated to ${newStatus.replace('_', ' ')}.`)

      setRejectionReasons((previous) => ({
        ...previous,
        [reference]: '',
      }))

      await fetchRequests()
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setUpdating('')
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Not specified'

    return new Date(date).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <h2>Moloto Green Connect</h2>
          <span>Administration</span>
        </div>

        <button className="admin-logout" onClick={onLogout}>
          Log Out
        </button>
      </header>

      <main className="admin-content">
        <section className="admin-welcome">
          <span className="admin-label">ADMINISTRATOR DASHBOARD</span>
          <h1>Welcome, {user.full_name}!</h1>
          <p>Review and manage customer service requests.</p>
        </section>

        <section className="admin-requests-section">
          <div className="admin-section-heading">
            <div>
              <h2>Customer Requests</h2>
              <p>Review requests and update their progress.</p>
            </div>

            <button
              className="admin-refresh"
              onClick={fetchRequests}
              disabled={loading || updating !== ''}
            >
              Refresh
            </button>
          </div>

          <div className="admin-filter">
            <label htmlFor="status-filter">Filter by status:</label>

            <select
              id="status-filter"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="all">All Requests</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {message && <div className="admin-success">{message}</div>}
          {error && <div className="admin-error">{error}</div>}

          {loading ? (
            <p className="admin-empty">Loading customer requests...</p>
          ) : requests.length === 0 ? (
            <div className="admin-empty">
              <h3>No requests found</h3>
              <p>There are no requests matching this filter.</p>
            </div>
          ) : (
            <div className="admin-request-list">
              {requests.map((item) => (
                <article className="admin-request-card" key={item.id}>
                  <div className="admin-request-top">
                    <div>
                      <span className="admin-reference-label">
                        REFERENCE NUMBER
                      </span>
                      <h3>{item.reference_number}</h3>
                    </div>

                    <span className={`admin-status status-${item.status}`}>
                      {item.status?.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="admin-customer-details">
                    <h4>Customer information</h4>
                    <p><strong>Name:</strong> {item.customer?.full_name || 'Not available'}</p>
                    <p><strong>Email:</strong> {item.customer?.email || 'Not provided'}</p>
                    <p><strong>Phone:</strong> {item.customer?.phone || 'Not provided'}</p>
                  </div>


<div className="admin-request-details">
  <p><strong>Service:</strong> {item.service_type}</p>
  <p><strong>Area:</strong> {item.service_area}</p>
  <p><strong>Address:</strong> {item.address}</p>
  <p><strong>Preferred date:</strong> {formatDate(item.preferred_date)}</p>
  <p><strong>Date submitted:</strong> {formatDate(item.created_at)}</p>
  <p><strong>Description:</strong> {item.description || 'No description provided'}</p>
</div>

{item.service_type?.toLowerCase() === 'community clean-up' && (
  <div className="admin-request-details cleanup-admin-details">
    <h4>Community Clean-up Details</h4>

    {item.cleanup_details ? (
      <>
        <p>
          <strong>Proposed location:</strong>{' '}
          {item.cleanup_details.proposed_location || 'Not provided'}
        </p>

        <p>
          <strong>Estimated participants:</strong>{' '}
          {item.cleanup_details.estimated_participants ?? 'Not provided'}
        </p>

        <p>
          <strong>Clean-up activity:</strong>{' '}
          {item.cleanup_details.cleanup_description || 'Not provided'}
        </p>

        <p>
          <strong>Additional requirements:</strong>{' '}
          {item.cleanup_details.additional_requirements || 'None specified'}
        </p>
      </>
    ) : (
      <p>Clean-up details are not available for this request.</p>
    )}
  </div>
)}


                  <div className="admin-actions">
                    {item.status === 'pending' && (
                      <>
                        <button
                          className="approve-button"
                          disabled={updating !== ''}
                          onClick={() => updateStatus(item.reference_number, 'approved')}
                        >
                          Approve
                        </button>

                        <div className="reject-controls">
                          <textarea
                            placeholder="Enter reason for rejection..."
                            value={rejectionReasons[item.reference_number] || ''}
                            onChange={(event) =>
                              setRejectionReasons((previous) => ({
                                ...previous,
                                [item.reference_number]: event.target.value,
                              }))
                            }
                          />

                          <button
                            className="reject-button"
                            disabled={updating !== ''}
                            onClick={() => updateStatus(item.reference_number, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      </>
                    )}

                    {item.status === 'approved' && (
                      <button
                        className="progress-button"
                        disabled={updating !== ''}
                        onClick={() => updateStatus(item.reference_number, 'in_progress')}
                      >
                        Start Work
                      </button>
                    )}

                    {item.status === 'in_progress' && (
                      <button
                        className="complete-button"
                        disabled={updating !== ''}
                        onClick={() => updateStatus(item.reference_number, 'completed')}
                      >
                        Mark Completed
                      </button>
                    )}

                    {(item.status === 'completed' || item.status === 'rejected') && (
                      <p className="admin-final-status">
                        This request is closed.
                      </p>
                    )}

                    {updating === item.reference_number && (
                      <p>Updating request...</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
