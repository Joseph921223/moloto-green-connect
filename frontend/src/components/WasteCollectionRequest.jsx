
import { useState } from 'react'
import './WasteCollectionRequest.css'
import API_BASE_URL from '../api'

function WasteCollectionRequest({ user, onBack }) {
  const [formData, setFormData] = useState({
    service_type_id: user.customer_type === 'business' ? '2' : '1',
    service_area_id: '',
    address: '',
    preferred_date: '',
    description: '',
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const token = sessionStorage.getItem('mgc_access_token')

      const response = await fetch(
        `${API_BASE_URL}/api/v1/service-requests`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...formData,
            service_type_id: Number(formData.service_type_id),
            service_area_id: Number(formData.service_area_id),
            preferred_date: formData.preferred_date || null,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Request submission failed.'
        )
      }

     setMessage(
  `Your request was submitted successfully! Reference: ${data.request?.reference_number || 'Reference number unavailable.'}`
)

      setFormData((previousData) => ({
        ...previousData,
        service_area_id: '',
        address: '',
        preferred_date: '',
        description: '',
      }))
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check that Flask is running.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="waste-request-page">
      <div className="waste-request-card">
        <button
          type="button"
          className="request-back-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <h1>Waste Collection Request</h1>
        <p>Complete the form to request waste collection.</p>

        {message && <div className="request-success">{message}</div>}
        {error && <div className="request-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Service type</label>
          <select
            name="service_type_id"
            value={formData.service_type_id}
            onChange={handleChange}
            required
          >
            {user.customer_type === 'household' && (
              <option value="1">Household Waste Collection</option>
            )}

            {user.customer_type === 'business' && (
              <option value="2">Business Waste Collection</option>
            )}
          </select>

          <label>Collection area</label>
          <select
            name="service_area_id"
            value={formData.service_area_id}
            onChange={handleChange}
            required
          >
            <option value="">Select your area</option>
            <option value="1">Moloto South</option>
            <option value="2">Moloto North</option>
            <option value="3">Marikana</option>
            <option value="4">Mampuru Park</option>
            <option value="5">Moloto City Phase 1</option>
            <option value="6">Moloto City Phase 2</option>
            <option value="7">Nkandla</option>
          </select>

          <label>Collection address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter your street, section, block or house details"
            required
          />

          <label>Preferred collection date</label>
          <input
            type="date"
            name="preferred_date"
            value={formData.preferred_date}
            onChange={handleChange}
          />

          <label>Additional instructions (optional)</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Tell us anything important about your collection"
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default WasteCollectionRequest
