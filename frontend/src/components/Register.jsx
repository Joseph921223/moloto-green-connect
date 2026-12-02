
import { useState } from 'react'
import './Register.css'
import API_BASE_URL from '../api'

function Register({ onBack }) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    customer_type: 'household',
    business_name: '',
    preferred_language: 'English',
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

    if (!formData.email.trim() && !formData.phone.trim()) {
      setError('Please enter either your email address or phone number.')
      return
    }

    if (formData.password.length < 12) {
      setError('Your password must contain at least 12 characters.')
      return
    }

    if (
      formData.customer_type === 'business' &&
      !formData.business_name.trim()
    ) {
      setError('Please enter your business name.')
      return
    }

    setLoading(true)

    const dataToSend = {
      ...formData,
      email: formData.email.trim() || null,
      phone: formData.phone.trim() || null,
      business_name:
        formData.customer_type === 'business'
          ? formData.business_name.trim()
          : null,
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dataToSend),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Registration failed. Please try again.'
        )
      }

      setMessage(data.message || 'Your account was created successfully!')

      setFormData({
        full_name: '',
        email: '',
        phone: '',
        password: '',
        customer_type: 'household',
        business_name: '',
        preferred_language: 'English',
      })
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check that the Flask backend is running.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-heading">
          <span>JOIN OUR COMMUNITY</span>
          <h1>Create Your Account</h1>
          <p>
            Register with Moloto Green Connect and help build a cleaner
            community.
          </p>
        </div>
        <button
  type="button"
  className="back-home-button"
  onClick={onBack}
>
  ← Back to Home
</button>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="full_name">Full name</label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            value={formData.full_name}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email address"
          />

          <label htmlFor="phone">Phone number</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
          />

          <small>Enter at least an email address or a phone number.</small>

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="At least 12 characters"
            minLength="12"
            required
          />

          <label htmlFor="customer_type">Account type</label>
          <select
            id="customer_type"
            name="customer_type"
            value={formData.customer_type}
            onChange={handleChange}
          >
            <option value="household">Household</option>
            <option value="business">Business</option>
          </select>

          {formData.customer_type === 'business' && (
            <>
              <label htmlFor="business_name">Business name</label>
              <input
                id="business_name"
                name="business_name"
                type="text"
                value={formData.business_name}
                onChange={handleChange}
                placeholder="Enter your business name"
                required
              />
            </>
          )}

          <label htmlFor="preferred_language">Preferred language</label>
          <select
            id="preferred_language"
            name="preferred_language"
            value={formData.preferred_language}
            onChange={handleChange}
          >
            <option value="English">English</option>
            <option value="Sepedi">Sepedi</option>
            <option value="isiNdebele">isiNdebele</option>
          </select>

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Register
