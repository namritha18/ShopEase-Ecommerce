
import { useState, useEffect } from 'react'
import {
  Routes,
  Route,
  Link,
  useNavigate
} from 'react-router-dom'

import { supabase } from './lib/supabase'
import Login from './pages/login'
import Register from './pages/Register'
import Checkout from './pages/Checkout'
import MyOrders from './pages/MyOrders'
import AdminDashboard from './pages/AdminDashboard'

import './App.css'

const products = [
  {
    id: 1,
    name: 'Wireless Headphones',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    rating: 4.5,
    category: 'Electronics'
  },
  {
    id: 2,
    name: 'Smart Watch',
    price: 2299,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
    rating: 4.3,
    category: 'Electronics'
  },
  {
    id: 3,
    name: 'Running Shoes',
    price: 1899,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    rating: 4.6,
    category: 'Fashion'
  },
  {
    id: 4,
    name: 'Backpack',
    price: 999,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500',
    rating: 4.2,
    category: 'Fashion'
  }
]

// HOME PAGE
function Home({ cart, setCart }) {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [search, setSearch] = useState('')
  const [cartMessage, setCartMessage] = useState('')

  // Automatically hide cart message
  useEffect(() => {
    if (!cartMessage) return

    const timer = setTimeout(() => {
      setCartMessage('')
    }, 2500)

    return () => clearTimeout(timer)
  }, [cartMessage])

  useEffect(() => {
    let active = true

    const checkAdmin = async (currentUser) => {
      if (!currentUser) {
        if (active) setIsAdmin(false)
        return
      }

      const { data, error } = await supabase.rpc('is_admin')

      if (active) {
        setIsAdmin(!error && data === true)
      }
    }

    const getUser = async () => {
      const {
        data: { session }
      } = await supabase.auth.getSession()

      if (active) {
        setUser(session?.user ?? null)
      }

      await checkAdmin(session?.user ?? null)
    }

    getUser()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const currentUser = session?.user ?? null

        if (active) {
          setUser(currentUser)
        }

        checkAdmin(currentUser)
      }
    )

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // IMPORTANT: Redirect admin accounts to their separate dashboard
  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true })
    }
  }, [isAdmin, navigate])

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setIsAdmin(false)
    setShowUserMenu(false)
    navigate('/login')
  }

  const addToCart = (product) => {
    const existingProduct = cart.find(
      (item) => item.id === product.id
    )

    if (existingProduct) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      )
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }

    setCartMessage(`${product.name} added to your cart.`)
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  )

  const fullName =
    user?.user_metadata?.full_name || user?.email || 'User'

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">

        <Link to="/" className="logo">
          ShopEase
        </Link>

        <input
          type="text"
          className="search-bar"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="nav-links">
          <Link to="/">Home</Link>

          <Link to="/cart">
            Cart 🛒 ({cart.reduce(
              (total, item) => total + item.quantity,
              0
            )})
          </Link>

          {user ? (
            <>
              <Link to="/my-orders">My Orders</Link>

              {isAdmin && (
                <Link to="/admin">Admin Dashboard</Link>
              )}

              <div className="profile-menu">

                <button
                  className="profile-button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                >
                  <span className="profile-avatar">
                    {fullName.charAt(0).toUpperCase()}
                  </span>

                  <span>Hi, {fullName.split(' ')[0]}</span>
                  <span>▾</span>
                </button>

                {showUserMenu && (
                  <div className="profile-dropdown">

                    <p className="profile-name">{fullName}</p>
                    <p className="profile-email">{user.email}</p>

                    <div className="dropdown-divider"></div>

                    <button onClick={logout}>
                      Logout
                    </button>

                  </div>
                )}

              </div>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>

      {/* CART MESSAGE */}
      {cartMessage && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: '85px',
            right: '25px',
            background: '#ffffff',
            color: '#222222',
            padding: '14px 22px',
            borderRadius: '8px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
            zIndex: 9999,
            borderLeft: '4px solid #28a745'
          }}
        >
          <strong>Added to cart!</strong>
          <p style={{ margin: '5px 0 0', fontSize: '14px' }}>
            {cartMessage}
          </p>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to ShopEase</h1>

          <p>
            Discover amazing products at amazing prices.
            Shop your favourites today!
          </p>

          <a href="#products" className="shop-now-btn">
            Shop Now
          </a>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories">
        <h2>Shop by Category</h2>

        <div className="category-list">
          <div className="category-card">
            <span>🎧</span>
            <h3>Electronics</h3>
          </div>

          <div className="category-card">
            <span>👟</span>
            <h3>Fashion</h3>
          </div>

          <div className="category-card">
            <span>🎒</span>
            <h3>Accessories</h3>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <h2>Featured Products</h2>

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div className="product-card" key={product.id}>

                <img src={product.image} alt={product.name} />

                <div className="product-info">
                  <h3>{product.name}</h3>

                  <p className="rating">
                    ⭐ {product.rating}
                  </p>

                  <h3>₹{product.price}</h3>

                  <button onClick={() => addToCart(product)}>
                    Add to Cart
                  </button>
                </div>

              </div>
            ))
          ) : (
            <p>No products found.</p>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <h2>ShopEase</h2>
        <p>Your one-stop destination for online shopping.</p>
        <p>© 2026 ShopEase. All rights reserved.</p>
      </footer>

    </div>
  )
}


// CART PAGE
function CartPage({ cart, setCart }) {
  const navigate = useNavigate()

  const updateQuantity = (id, change) => {
    setCart(
      cart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const removeItem = (id) => {
    setCart(cart.filter((item) => item.id !== id))
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (
    <div className="cart-container">

      <h1>My Shopping Cart 🛒</h1>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Your cart is empty!</h2>

          <p>
            Looks like you haven't added anything yet.
          </p>

          <Link to="/" className="shop-btn">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-layout">

          <div className="cart-products">

            {cart.map((item) => (
              <div className="cart-product" key={item.id}>

                <img src={item.image} alt={item.name} />

                <div className="cart-product-info">
                  <h3>{item.name}</h3>
                  <p>₹{item.price}</p>

                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.id, -1)}>
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button onClick={() => updateQuantity(item.id, 1)}>
                      +
                    </button>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>

                <h3>
                  ₹{item.price * item.quantity}
                </h3>

              </div>
            ))}

          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <p>
              Subtotal
              <span>₹{total}</span>
            </p>

            <p>
              Delivery
              <span>FREE</span>
            </p>

            <hr />

            <h3>Total: ₹{total}</h3>

            <button
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>

            <Link to="/" className="continue-link">
              Continue Shopping
            </Link>
          </div>

        </div>
      )}

    </div>
  )
}


// MAIN APP
function App() {
  const [cart, setCart] = useState([])

  return (
    <Routes>

      <Route
        path="/"
        element={
          <Home
            cart={cart}
            setCart={setCart}
          />
        }
      />

      <Route
        path="/cart"
        element={
          <CartPage
            cart={cart}
            setCart={setCart}
          />
        }
      />

      <Route
        path="/checkout"
        element={
          <Checkout
            cart={cart}
            setCart={setCart}
          />
        }
      />

      <Route
        path="/my-orders"
        element={<MyOrders />}
      />

      <Route
        path="/admin"
        element={<AdminDashboard />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

    </Routes>
  )
}

export default App
