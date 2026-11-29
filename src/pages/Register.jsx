
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Register() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        }
      }
    })

    setLoading(false)

    if (error) {
      setError(error.message)
    } else if (data.session) {
      navigate('/')
    } else {
      setMessage(
        'Registration successful! Please check your email to verify your account.'
      )
    }
  }

  const styles = {
    page: {
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '30px 18px',
      boxSizing: 'border-box',
      background: 'linear-gradient(135deg, #101b35, #263e63)'
    },
    card: {
      width: '100%',
      maxWidth: '450px',
      padding: '38px 35px',
      boxSizing: 'border-box',
      background: '#ffffff',
      borderRadius: '18px',
      boxShadow: '0 15px 45px rgba(0,0,0,0.25)',
      textAlign: 'center'
    },
    logo: {
      fontSize: '30px',
      marginBottom: '8px'
    },
    brand: {
      fontSize: '25px',
      fontWeight: '800',
      color: '#172b4d',
      margin: '0 0 8px'
    },
    subtitle: {
      color: '#718096',
      marginBottom: '25px',
      fontSize: '14px'
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      width: '100%'
    },
    input: {
      width: '100%',
      height: '50px',
      padding: '0 15px',
      boxSizing: 'border-box',
      border: '1px solid #d9e0e9',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none',
      background: '#ffffff'
    },
    button: {
      width: '100%',
      height: '50px',
      border: 'none',
      borderRadius: '8px',
      background: '#172b4d',
      color: '#ffffff',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '5px'
    },
    footer: {
      color: '#718096',
      fontSize: '14px',
      marginTop: '22px'
    },
    link: {
      color: '#2455a4',
      fontWeight: '600',
      textDecoration: 'none'
    },
    error: {
      color: '#dc2626',
      fontSize: '13px',
      margin: '0'
    },
    success: {
      color: '#15803d',
      fontSize: '13px',
      margin: '0'
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🛍️</div>
        <h1 style={styles.brand}>ShopEase</h1>
        <p style={styles.subtitle}>Create your account and start shopping!</p>

        <form style={styles.form} onSubmit={handleRegister}>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder="Create password (minimum 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {error && <p style={styles.error}>{error}</p>}
          {message && <p style={styles.success}>{message}</p>}

          <button
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1
            }}
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Login</Link>
        </p>

        <Link to="/" style={styles.link}>← Back to Home</Link>
      </div>
    </div>
  )
}

export default Register
