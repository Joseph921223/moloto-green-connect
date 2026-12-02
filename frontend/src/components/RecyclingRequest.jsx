
import { useState } from 'react'
import './RecyclingRequest.css'
import API_BASE_URL from '../api'

const materials = [
  { id: 1, name: 'Plastic Bottles' },
  { id: 2, name: 'Cardboard' },
  { id: 3, name: 'Aluminium Cans/Tins' },
]

function RecyclingRequest({ user, onBack }) {
  const [formData, setFormData] = useState({
    service_area_id: '',
    address: '',
    preferred_date: '',
    description: '',
  })

  const [selectedMaterials, setSelectedMaterials] = useState([])
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  function handleMaterialChange(materialId, field, value) {
    setSelectedMaterials((previous) => {
      const existing = previous.find((item) => item.material_id === materialId)

      if (existing) {
        return previous.map((item) =>
          item.material_id === materialId
            ? { ...item, [field]: value }
            : item
        )
      }

      return [
        ...previous,
        {
          material_id: materialId,
          quantity: field === 'quantity' ? value : '',
          unit: field === 'unit' ? value : 'kg',
          notes: '',
        },
      ]
    })
  }

  function toggleMaterial(materialId) {
    setSelectedMaterials((previous) => {
      const exists = previous.some(
        (item) => item.material_id === materialId
      )

      if (exists) {
        return previous.filter(
          (item) => item.material_id !== materialId
        )
      }

      return [
        ...previous,
        {
          material_id: materialId,
          quantity: '',
          unit: 'kg',
          notes: '',
        },
      ]
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (selectedMaterials.length === 0) {
      setError('Please select at least one recyclable material.')
      return
    }

    const invalidMaterial = selectedMaterials.some(
      (item) =>
        !item.quantity ||
        Number(item.quantity) <= 0 ||
        !Number.isFinite(Number(item.quantity))
    )

    if (invalidMaterial) {
      setError('Please enter a valid quantity for every selected material.')
      return
    }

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
            service_type_id: 3,
            service_area_id: Number(formData.service_area_id),
            address: formData.address.trim(),
            preferred_date: formData.preferred_date || null,
            description: formData.description.trim(),
            materials: selectedMaterials.map((item) => ({
  material_id: item.material_id,
  estimated_quantity: Number(item.quantity),
  unit: item.unit,
})),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to submit recycling request.')
      }

      setMessage(
        `Recycling request submitted successfully! Reference: ${data.request?.reference_number || 'Unavailable'}`
      )

      setFormData({
        service_area_id: '',
        address: '',
        preferred_date: '',
        description: '',
      })

      setSelectedMaterials([])
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Check that Flask is running.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="recycling-page">
      <div className="recycling-card">
        <button type="button" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <h1>Recycling Collection</h1>
        <p>
          Select the recyclable materials you want us to collect.
        </p>

        <p>Customer: {user.full_name}</p>

        {message && <div className="recycling-success">{message}</div>}
        {error && <div className="recycling-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <h3>Select recyclable materials</h3>

          {materials.map((material) => {
            const selected = selectedMaterials.find(
              (item) => item.material_id === material.id
            )

            return (
              <div className="material-item" key={material.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(selected)}
                    onChange={() => toggleMaterial(material.id)}
                  />
                  {material.name}
                </label>

                {selected && (
                  <div className="material-fields">
                    <label>
                      Quantity
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={selected.quantity}
                        onChange={(event) =>
                          handleMaterialChange(
                            material.id,
                            'quantity',
                            event.target.value
                          )
                        }
                        required
                      />
                    </label>

                    <label>
                      Unit
                      <select
                        value={selected.unit}
                        onChange={(event) =>
                          handleMaterialChange(
                            material.id,
                            'unit',
                            event.target.value
                          )
                        }
                      >
                        <option value="kg">Kilograms (kg)</option>
                        <option value="bags">Bags</option>
                        <option value="pieces">Pieces</option>
                      </select>
                    </label>
                  </div>
                )}
              </div>
            )
          })}

          <label htmlFor="recycling-area">Collection area</label>
          <select
            id="recycling-area"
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

          <label htmlFor="recycling-address">Collection address</label>
          <textarea
            id="recycling-address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter your collection address"
            required
          />

          <label htmlFor="recycling-date">Preferred collection date</label>
          <input
            id="recycling-date"
            type="date"
            name="preferred_date"
            value={formData.preferred_date}
            onChange={handleChange}
          />

          <label htmlFor="recycling-description">Additional notes</label>
          <textarea
            id="recycling-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Any additional information?"
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Recycling Request'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default RecyclingRequest
