
import { useState } from 'react'
import './CommunityCleanupRequest.css'
import API_BASE_URL from '../api'

function CommunityCleanupRequest({ user, onBack }) {
  const [formData, setFormData] = useState({
    service_area_id: '',
    address: '',
    preferred_date: '',
    proposed_location: '',
    estimated_participants: '',
    cleanup_description: '',
    additional_requirements: '',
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
            service_type_id: 4,
            service_area_id: Number(formData.service_area_id),
            address: formData.address.trim(),
            preferred_date: formData.preferred_date || null,
            description: '',
            cleanup_details: {
              proposed_location: formData.proposed_location.trim(),
              estimated_participants: formData.estimated_participants
                ? Number(formData.estimated_participants)
                : null,
              cleanup_description: formData.cleanup_description.trim(),
              additional_requirements:
                formData.additional_requirements.trim() || null,
            },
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
        `Your clean-up request was submitted successfully! Reference: ${
          data.request?.reference_number || 'Reference number unavailable.'
        }`
      )

      setFormData({
        service_area_id: '',
        address: '',
        preferred_date: '',
        proposed_location: '',
        estimated_participants: '',
        cleanup_description: '',
        additional_requirements: '',
      })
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
    <div className="cleanup-request-page">
      <div className="cleanup-request-card">
        <button
          type="button"
          className="cleanup-back-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <h1>Community Clean-up Request</h1>
        <p>
          Suggest a location and tell us about the clean-up
          activity you would like to organise.
        </p>

        {message && <div className="cleanup-success">{message}</div>}
        {error && <div className="cleanup-error">{error}</div>}

        <form onSubmit={handleSubmit}>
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

          <label>Your address or contact location</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter your street, section, block or house details"
            required
          />

          <label>Proposed clean-up location</label>
          <input
            type="text"
            name="proposed_location"
            value={formData.proposed_location}
            onChange={handleChange}
            placeholder="Example: Near the local school"
            required
          />

          <label>Estimated number of participants (optional)</label>
          <input
            type="number"
            name="estimated_participants"
            value={formData.estimated_participants}
            onChange={handleChange}
            min="1"
            max="10000"
            placeholder="Example: 20"
          />

          <label>Preferred clean-up date (optional)</label>
          <input
            type="date"
            name="preferred_date"
            value={formData.preferred_date}
            onChange={handleChange}
          />

          <label>Describe the clean-up activity</label>
          <textarea
            name="cleanup_description"
            value={formData.cleanup_description}
            onChange={handleChange}
            placeholder="Describe the area and the type of clean-up needed"
            required
          />

          <label>Additional requirements (optional)</label>
          <textarea
            name="additional_requirements"
            value={formData.additional_requirements}
            onChange={handleChange}
            placeholder="Mention any additional support or requirements"
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Clean-up Request'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CommunityCleanupRequest
