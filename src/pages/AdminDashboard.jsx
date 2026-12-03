
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function AdminDashboard() {
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [adminEmail, setAdminEmail] = useState('Admin')

  useEffect(() => {
    checkAdmin()
  }, [])

  async function checkAdmin() {
    setLoading(true)
    setError('')

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser()

    if (userError || !user) {
      navigate('/login', { replace: true })
      return
      <div style={{ padding: 30, background: 'white', color: 'black' }}>
  ADMIN DASHBOARD PAGE IS OPENING
</div>
    }

    setAdminEmail(user.email || 'Admin')

    const { data: isAdmin, error: adminError } =
      await supabase.rpc('is_admin')
    if (adminError || isAdmin !== true) {
      setError('You are not authorized to access the Admin Dashboard.')
      setLoading(false)
      return
    }

    await fetchOrders()
  }

  async function fetchOrders() {
    setError('')

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
    } else {
      setOrders(data || [])
    }

    setLoading(false)
  }

  async function updateStatus(id, status) {
    setUpdatingId(id)

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)

    if (error) {
      alert(error.message)
    } else {
      setOrders(previous =>
        previous.map(order =>
          order.id === id ? { ...order, status } : order
        )
      )
    }

    setUpdatingId(null)
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert(error.message)
      return
    }

    navigate('/login', { replace: true })
  }

  const pending = orders.filter(
    order => (order.status || '').toLowerCase() === 'pending'
  ).length

  const confirmed = orders.filter(
    order => (order.status || '').toLowerCase() === 'confirmed'
  ).length

  const delivered = orders.filter(
    order => (order.status || '').toLowerCase() === 'delivered'
  ).length

  const money = amount =>
    Number(amount || 0).toLocaleString('en-IN')

  const styles = {
    page: {
      minHeight: '100vh',
      background: '#f4f6fb',
      fontFamily: 'Arial, sans-serif',
      color: '#20243a'
    },
    sidebar: {
      position: 'fixed',
      top: 0,
      left: 0,
      bottom: 0,
      width: 235,
      background: '#20243a',
      color: 'white',
      padding: '28px 18px',
      boxSizing: 'border-box'
    },
    logo: {
      fontSize: 25,
      fontWeight: 'bold',
      marginBottom: 45
    },
    sideLink: {
      display: 'block',
      padding: '14px 16px',
      borderRadius: 9,
      background: '#353c58',
      color: 'white',
      textDecoration: 'none',
      marginBottom: 12
    },
    main: {
      marginLeft: 235,
      padding: '30px 4%',
      boxSizing: 'border-box'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 15,
      marginBottom: 30
    },
    button: {
      padding: '11px 17px',
      border: 'none',
      borderRadius: 8,
      background: '#4f46e5',
      color: 'white',
      cursor: 'pointer',
      fontWeight: 'bold'
    },
    stats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
      gap: 18,
      marginBottom: 30
    },
    stat: {
      background: 'white',
      padding: 22,
      borderRadius: 13,
      boxShadow: '0 3px 12px rgba(0,0,0,0.04)'
    },
    card: {
      background: 'white',
      padding: 24,
      borderRadius: 13,
      marginBottom: 22,
      boxShadow: '0 3px 12px rgba(0,0,0,0.04)'
    },
    input: {
      padding: 11,
      borderRadius: 8,
      border: '1px solid #d8dbe5',
      background: '#fff',
      width: '100%',
      maxWidth: 260
    },
    label: {
      color: '#777',
      fontSize: 14
    }
  }

  return (
    <div style={styles.page}>

      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>🛍️ ShopEase</div>

        <p style={{ color: '#aeb5cf', fontSize: 12 }}>
          ADMIN MENU
        </p>

        <a href="#dashboard" style={styles.sideLink}>
          📊 Dashboard
        </a>

        <a href="#orders" style={styles.sideLink}>
          📦 All Orders
        </a>

        <div style={{
          position: 'absolute',
          bottom: 30,
          left: 18,
          right: 18
        }}>
          <p style={{ fontSize: 12, color: '#aeb5cf' }}>
            LOGGED IN AS
          </p>

          <p style={{
            fontSize: 12,
            overflowWrap: 'anywhere'
          }}>
            {adminEmail}
          </p>

          <button
            onClick={logout}
            style={{
              ...styles.button,
              background: '#dc3545',
              width: '100%',
              marginTop: 10
            }}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main style={styles.main}>

        <div id="dashboard" style={styles.header}>
          <div>
            <h1 style={{ margin: 0 }}>Admin Dashboard</h1>
            <p style={{ color: '#777' }}>
              Welcome back! Manage your ShopEase store.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            style={styles.button}
            disabled={loading}
          >
            ↻ Refresh Orders
          </button>
        </div>

        {/* STATISTICS */}
        <div style={styles.stats}>

          <div style={styles.stat}>
            <p style={styles.label}>Total Orders</p>
            <h2>{orders.length}</h2>
            <span>📦 All customer orders</span>
          </div>

          <div style={styles.stat}>
            <p style={styles.label}>Pending Orders</p>
            <h2 style={{ color: '#e89b20' }}>{pending}</h2>
            <span>⏳ Awaiting confirmation</span>
          </div>

          <div style={styles.stat}>
            <p style={styles.label}>Confirmed Orders</p>
            <h2 style={{ color: '#2879d0' }}>{confirmed}</h2>
            <span>✓ Confirmed orders</span>
          </div>

          <div style={styles.stat}>
            <p style={styles.label}>Delivered Orders</p>
            <h2 style={{ color: '#239b68' }}>{delivered}</h2>
            <span>🚚 Successfully delivered</span>
          </div>

        </div>

        {/* ORDERS */}
        <section id="orders">
          <h2>Customer Orders</h2>
          <p style={{ color: '#777' }}>
            View customer information and manage deliveries.
          </p>

          {loading ? (
            <div style={styles.card}>
              <h3>Loading orders...</h3>
            </div>
          ) : error ? (
            <div style={{
              ...styles.card,
              color: '#c0392b'
            }}>
              {error}
            </div>
          ) : orders.length === 0 ? (
            <div style={styles.card}>
              <h3>No orders found.</h3>
              <p>Customer orders will appear here.</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} style={styles.card}>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12
                }}>
                  <div>
                    <h3>
                      Order #{String(order.id).slice(0, 8)}
                    </h3>
                    <p style={styles.label}>
                      {new Date(order.created_at).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <strong style={{
                    background: '#eef0ff',
                    color: '#4f46e5',
                    padding: '9px 14px',
                    borderRadius: 20
                  }}>
                    {order.status || 'Pending'}
                  </strong>
                </div>

                <hr style={{
                  border: 0,
                  borderTop: '1px solid #eee',
                  margin: '20px 0'
                }} />

                <h4>Customer Details</h4>

                <p><strong>Name:</strong> {order.customer_name || 'Not provided'}</p>
                <p><strong>Email:</strong> {order.email || 'Not provided'}</p>
                <p><strong>Phone:</strong> {order.phone || 'Not provided'}</p>
                <p><strong>Delivery Address:</strong> {order.address || 'Not provided'}</p>

                <h4>Products Ordered</h4>

                {(Array.isArray(order.items) ? order.items : []).map((item, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 15,
                    marginBottom: 14,
                    flexWrap: 'wrap'
                  }}>
                    <img
                      src={item.image || item.image_url || 'https://placehold.co/70x70?text=Product'}
                      alt={item.name || item.title || 'Product'}
                      style={{
                        width: 70,
                        height: 70,
                        objectFit: 'contain',
                        background: '#f5f5f5',
                        borderRadius: 9
                      }}
                    />

                    <div>
                      <strong>{item.name || item.title || 'Product'}</strong>
                      <p style={{ margin: '6px 0', color: '#777' }}>
                        Quantity: {item.quantity || 1}
                      </p>
                      <p style={{ margin: 0 }}>
                        Price: ₹{money(item.price)}
                      </p>
                    </div>
                  </div>
                ))}

                <div style={{
                  background: '#f7f8fc',
                  padding: 15,
                  borderRadius: 9,
                  marginTop: 15
                }}>
                  <h3 style={{ margin: 0 }}>
                    Order Total: ₹{money(order.total)}
                  </h3>
                </div>

                <div style={{ marginTop: 22 }}>
                  <label style={{ display: 'block', marginBottom: 9 }}>
                    <strong>Update Order Status</strong>
                  </label>

                  <select
                    value={order.status || 'Pending'}
                    disabled={updatingId === order.id}
                    onChange={e => updateStatus(order.id, e.target.value)}
                    style={styles.input}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  {updatingId === order.id && (
                    <span style={{ marginLeft: 10 }}>
                      Updating...
                    </span>
                  )}
                </div>

              </div>
            ))
          )}
        </section>

      </main>
    </div>
  )
}

export default AdminDashboard
