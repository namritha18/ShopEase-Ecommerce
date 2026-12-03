
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchOrders()
  }, [])

  async function fetchOrders() {
    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      if (!user) {
        window.location.href = '/login'
        return
      }

      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setOrders(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }
    function deliveryDate(order) {
  const date = order.estimated_delivery_date
    ? new Date(`${order.estimated_delivery_date}T00:00:00`)
    : new Date(order.created_at)

  if (!order.estimated_delivery_date) {
    date.setDate(date.getDate() + 5)
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}
  

  function getStatus(status) {
    const value = (status || 'Pending').toLowerCase().trim()

    if (value.includes('cancel')) return -1
    if (value.includes('out for delivery')) return 3
    if (value.includes('delivered')) return 4
    if (value.includes('shipped')) return 2
    if (value.includes('confirm')) return 1

    return 0
  }

  const steps = [
    'Order Placed',
    'Confirmed',
    'Shipped',
    'Out for Delivery',
    'Delivered'
  ]

  if (loading) {
    return (
      <h2 style={{ textAlign: 'center', marginTop: 80 }}>
        Loading your orders...
      </h2>
    )
  }

  if (error) {
    return (
      <h3 style={{ textAlign: 'center', color: 'red' }}>
        {error}
      </h3>
    )
  }

  return (
    <div style={{
      background: '#f7f8fc',
      minHeight: '100vh',
      padding: '35px 5%',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: '#222', marginBottom: 8 }}>
        My Orders
      </h1>

      <p style={{ color: '#777', marginBottom: 30 }}>
        Track your purchases and delivery updates
      </p>

      {orders.length === 0 ? (
        <div style={{
          background: 'white',
          padding: 50,
          textAlign: 'center',
          borderRadius: 15
        }}>
          <h2>No orders yet!</h2>
          <p>Start shopping to see your orders here.</p>
          <Link to="/" style={{ color: '#6c4de6' }}>
            Continue Shopping
          </Link>
        </div>
      ) : (
        orders.map(order => {
          const currentStep = getStatus(order.status)
          const items = Array.isArray(order.items) ? order.items : []

          return (
            <div key={order.id} style={{
              background: 'white',
              borderRadius: 15,
              padding: 25,
              marginBottom: 25,
              boxShadow: '0 3px 15px rgba(0,0,0,0.06)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 15,
                borderBottom: '1px solid #eee',
                paddingBottom: 18
              }}>
                <div>
                  <h3 style={{ margin: 0 }}>
                    Order #{String(order.id).slice(0, 8)}
                  </h3>

                  <p style={{ color: '#888', marginBottom: 0 }}>
                    Ordered on {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </p>
                </div>

                <div>
                  <span style={{
                    background: currentStep === -1 ? '#ffe5e5' : '#e5f8eb',
                    color: currentStep === -1 ? '#c62828' : '#16833b',
                    padding: '9px 16px',
                    borderRadius: 20,
                    fontWeight: 'bold'
                  }}>
                    {order.status || 'Pending'}
                  </span>
                </div>
              </div>

              <h3 style={{ marginTop: 22 }}>
                Items Ordered
              </h3>

              {items.map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '15px 0',
                  borderBottom: '1px solid #f0f0f0'
                }}>
                  <img
                    src={item.image || item.image_url || 'https://placehold.co/100x100?text=Product'}
                    alt={item.name || item.title || 'Product'}
                    style={{
                      width: 90,
                      height: 90,
                      objectFit: 'contain',
                      borderRadius: 10,
                      background: '#f7f7f7'
                    }}
                  />

                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 8px' }}>
                      {item.name || item.title || 'Product'}
                    </h4>

                    <p style={{ color: '#777', margin: 0 }}>
                      Quantity: {item.quantity || 1}
                    </p>

                    <strong>
                      ₹{Number(item.price || 0).toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              ))}

              <div style={{
                background: '#f8f5ff',
                padding: 18,
                borderRadius: 10,
                marginTop: 20
              }}>
                <h3 style={{ margin: '0 0 8px', color: '#5935b5' }}>
                  Estimated Delivery
                </h3>

                <h2 style={{ margin: 0 }}>
                  {deliveryDate(order)}
                </h2>

                <p style={{ color: '#777', marginBottom: 0 }}>
                  Estimated 5 days after order placement
                </p>
              </div>

              {currentStep === -1 ? (
                <h3 style={{ color: '#c62828' }}>
                  This order has been cancelled.
                </h3>
              ) : (
                <div style={{ marginTop: 25 }}>
                  <h3>Order Tracking</h3>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 5,
                    marginTop: 25
                  }}>
                    {steps.map((step, index) => (
                      <div key={step} style={{
                        flex: 1,
                        textAlign: 'center'
                      }}>
                        <div style={{
                          width: 25,
                          height: 25,
                          borderRadius: '50%',
                          background: index <= currentStep ? '#20a45a' : '#ddd',
                          color: 'white',
                          margin: 'auto',
                          lineHeight: '25px',
                          fontSize: 13
                        }}>
                          {index <= currentStep ? '✓' : index + 1}
                        </div>

                        <p style={{
                          fontSize: 11,
                          color: index <= currentStep ? '#16833b' : '#888'
                        }}>
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{
                borderTop: '1px solid #eee',
                marginTop: 20,
                paddingTop: 18
              }}>
                <p>
                  <strong>Delivery Address:</strong> {order.address}
                </p>

                <p>
                  <strong>Phone:</strong> {order.phone}
                </p>

                <h2 style={{ color: '#5935b5' }}>
                  Total: ₹{Number(order.total || 0).toLocaleString('en-IN')}
                </h2>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

export default MyOrders
