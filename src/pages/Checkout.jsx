
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Checkout({ cart, setCart }) {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [deliveryDate, setDeliveryDate] = useState('')

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const placeOrder = async (e) => {
    e.preventDefault()
    setError('')

    if (cart.length === 0) {
      setError('Your cart is empty.')
      return
    }

    setLoading(true)

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('Please login before placing an order.')
        return
      }

      // Calculate delivery date: 5 days after order placement
      const estimatedDate = new Date()
      estimatedDate.setDate(estimatedDate.getDate() + 5)

      // Save date in local YYYY-MM-DD format
      const year = estimatedDate.getFullYear()
      const month = String(estimatedDate.getMonth() + 1).padStart(2, '0')
      const day = String(estimatedDate.getDate()).padStart(2, '0')

      const savedDeliveryDate = `${year}-${month}-${day}`
      console.log('Delivery date being saved:', savedDeliveryDate)

      const { error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: user.id,
            customer_name: name.trim(),
            email: user.email,
            phone: phone.trim(),
            address: address.trim(),
            items: cart,
            total: total,
            status: 'Pending',
            estimated_delivery_date: savedDeliveryDate
          }
        ])

      if (orderError) {
        throw orderError
      }

      setDeliveryDate(
        estimatedDate.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })
      )

      setCart([])
      setOrderSuccess(true)

    } catch (err) {
      console.error('Order error:', err)
      setError(err.message || 'Could not place your order.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="checkout-container">

      <h1>Checkout</h1>

      <div className="checkout-layout">

        <form
          onSubmit={placeOrder}
          className="checkout-form"
        >

          <h2>Delivery Details</h2>

          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            pattern="[0-9]{10}"
            title="Enter a 10-digit phone number"
            required
          />

          <label>Delivery Address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your complete delivery address"
            rows="4"
            required
          />

          <h2>Payment Method</h2>

          <div className="payment-option">
            <input type="radio" checked readOnly />
            <span>Cash on Delivery (COD)</span>
          </div>

          {error && (
            <p className="checkout-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="place-order-btn"
            disabled={loading || cart.length === 0}
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>

          <Link to="/cart" className="back-cart">
            Back to Cart
          </Link>

        </form>

        <div className="checkout-summary">

          <h2>Order Summary</h2>

          {cart.map((item) => (
            <div className="checkout-item" key={item.id}>
              <span>
                {item.name} × {item.quantity}
              </span>

              <span>
                ₹{item.price * item.quantity}
              </span>
            </div>
          ))}

          <hr />

          <p>
            Delivery <span>FREE</span>
          </p>

          <h3>Total: ₹{total}</h3>

        </div>

      </div>

      {orderSuccess && (
        <div className="success-overlay">

          <div className="success-popup">

            <div className="success-icon">
              ✓
            </div>

            <h2>Order Placed Successfully!</h2>

            <p>
              Thank you for shopping with ShopEase.
              Your order has been received successfully.
            </p>

            <p className="success-status">
              Order Status: Pending
            </p>

            <p>
              <strong>Estimated Delivery:</strong>
              <br />
              {deliveryDate}
            </p>

            <button
              onClick={() => navigate('/my-orders')}
            >
              View My Orders
            </button>

            <button
              onClick={() => navigate('/')}
              style={{ marginTop: 10 }}
            >
              Continue Shopping
            </button>

          </div>

        </div>
      )}

    </div>
  )
}

export default Checkout
