
import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Link, useNavigate } from 'react-router-dom'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      // Login using Supabase
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password
        })

      if (loginError) {
        throw loginError
      }

      // Check whether this account is an admin
      const { data: isAdmin, error: adminError } =
        await supabase.rpc('is_admin')

      if (adminError) {
        setError(
          'Login successful, but admin verification failed: ' +
          adminError.message
        )
        return
      }

      // Redirect based on account type
      if (isAdmin === true) {
        navigate('/admin', { replace: true })
      } else {
        navigate('/', { replace: true })
      }

    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-logo">
          <div className="auth-icon">🛍️</div>
          <h1>ShopEase</h1>
        </div>

        <p className="auth-subtitle">Welcome Back</p>

        <form className="auth-form" onSubmit={handleLogin}>

          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login to Account'}
          </button>

        </form>

        <p className="auth-register">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        <p className="auth-home">
          <Link to="/">← Back to Home</Link>
        </p>

      </div>
    </div>
  )
}

export default Login
