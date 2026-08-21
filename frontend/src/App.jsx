import React, { useEffect, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3006'
const PRODUCT_API = import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:3003'

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, options)
  const text = await response.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    data = { message: text || `Request failed with status ${response.status}` }
  }
  if (!response.ok) throw new Error(data.message || `Request failed with status ${response.status}`)
  return data
}

function decodeToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

function AuthForm({ mode, setMode, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setBusy(true)
    try {
      if (mode === 'register') {
        await request('/api/v1/auth/register', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ email, password, fullName })
        })
        setMode('login')
        setMessage('Account created. Sign in to continue.')
      } else {
        const data = await request('/api/v1/auth/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ email, password })
        })
        onLogin(data.token)
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === 'register' && (
        <label>Full name<input value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Alex Morgan" /></label>
      )}
      <label>Email<input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></label>
      <label>Password<input type="password" required minLength="8" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" /></label>
      <button className="primary-button" disabled={busy} type="submit">{busy ? 'Working...' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
      {message && <p className="form-message">{message}</p>}
      <button className="text-button" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage('') }}>
        {mode === 'login' ? 'Need an account? Create one' : 'Already registered? Sign in'}
      </button>
    </form>
  )
}

function Dashboard({ token, onLogout }) {
  const [health, setHealth] = useState('Checking')
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [catalogState, setCatalogState] = useState('loading')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cartItems, setCartItems] = useState([])
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutComplete, setCheckoutComplete] = useState(false)
  const user = decodeToken(token) || {}

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const cartTotal = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0)

  function addToCart(product) {
    setCartItems(items => {
      const existing = items.find(item => item.id === product.id)
      if (existing) return items.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      return [...items, { ...product, quantity: 1 }]
    })
    setCartOpen(true)
  }

  function updateQuantity(id, change) {
    setCartItems(items => items.flatMap(item => item.id === id ? [{ ...item, quantity: item.quantity + change }] : [item]).filter(item => item.quantity > 0))
  }

  useEffect(() => {
    request('/health').then(() => setHealth('Operational')).catch(() => setHealth('Unavailable'))
  }, [])

  useEffect(() => {
    const query = search ? `?search=${encodeURIComponent(search)}` : ''
    fetch(`${PRODUCT_API}/api/v1/products${query}`).then(async response => {
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Catalog unavailable')
      setProducts(data.data || [])
      setCatalogState('ready')
    }).catch(() => setCatalogState('error'))
  }, [search])

  return (
    <main className="dashboard">
      <header className="topbar"><div className="brand-mark">MS</div><div><strong>Microservice Console</strong><span>Local development workspace</span></div><button className="cart-button" onClick={() => setCartOpen(true)}>Cart <b>{cartCount}</b></button><button className="outline-button" onClick={onLogout}>Sign out</button></header>
      <section className="welcome"><div><p className="eyebrow">AUTHENTICATED SESSION</p><h1>Good to see you, {user.email || 'there'}.</h1><p className="muted">Your local microservices workspace is ready. This is the starting point for the product, order, and notification modules.</p></div><div className="status-pill"><span /> {health}</div></section>
      <section className="metrics"><article><span className="metric-label">Session role</span><strong>{user.role || 'CUSTOMER'}</strong><small>JWT claim</small></article><article><span className="metric-label">Service health</span><strong>{health}</strong><small>Auth API /health</small></article><article><span className="metric-label">API endpoint</span><strong>v1 auth</strong><small>localhost:3006</small></article></section>
      <section className="catalog-section"><div className="section-heading"><div><p className="eyebrow">CUSTOMER CATALOG</p><h2>Find something useful.</h2></div><input className="catalog-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search products..." /></div>{catalogState === 'loading' && <p className="muted">Loading the catalog...</p>}{catalogState === 'error' && <p className="error-state">The catalog service is unavailable. Check that Product Service is running on port 3003.</p>}{catalogState === 'ready' && products.length === 0 && <p className="empty-state">No products match that search.</p>}<div className="product-grid">{products.map(product => <article className="product-card" key={product.id}><button className="product-open" onClick={() => setSelectedProduct(product)}><div className="product-image">{product.image_url ? <img src={product.image_url} alt="" /> : <span>{product.category?.slice(0, 2).toUpperCase() || 'NX'}</span>}</div><div className="product-meta"><span>{product.category}</span><strong>{product.name}</strong><p>{product.description}</p><div><b>₹{Number(product.price).toLocaleString('en-IN')}</b><small>{product.stock_quantity > 0 ? 'In stock' : 'Check availability'}</small></div></div></button><button className="add-button" onClick={() => addToCart(product)}>Add to cart</button></article>)}</div></section>
      {selectedProduct && <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}><section className="product-modal" onClick={event => event.stopPropagation()}><button className="modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close">x</button><div className="product-image modal-image">{selectedProduct.category?.slice(0, 2).toUpperCase() || 'NX'}</div><p className="eyebrow">{selectedProduct.category}</p><h2>{selectedProduct.name}</h2><p className="muted">{selectedProduct.description}</p><strong className="modal-price">₹{Number(selectedProduct.price).toLocaleString('en-IN')}</strong><button className="primary-button" onClick={() => { addToCart(selectedProduct); setSelectedProduct(null) }}>Add to cart</button></section></div>}
      {cartOpen && <div className="drawer-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={event => event.stopPropagation()}><div className="drawer-heading"><div><p className="eyebrow">YOUR BAG</p><h2>Cart <span>({cartCount})</span></h2></div><button className="modal-close" onClick={() => setCartOpen(false)} aria-label="Close cart">x</button></div>{cartItems.length === 0 ? <div className="cart-empty"><strong>Your cart is waiting.</strong><p>Add a product from the catalog to begin your order.</p><button className="primary-button" onClick={() => { setCartOpen(false); document.querySelector('.catalog-section')?.scrollIntoView({ behavior: 'smooth' }) }}>Browse catalog</button></div> : <><div className="cart-lines">{cartItems.map(item => <div className="cart-line" key={item.id}><div><strong>{item.name}</strong><small>₹{Number(item.price).toLocaleString('en-IN')} each</small></div><div className="quantity-control"><button onClick={() => updateQuantity(item.id, -1)}>-</button><b>{item.quantity}</b><button onClick={() => updateQuantity(item.id, 1)}>+</button></div></div>)}</div><div className="cart-summary"><span>Subtotal</span><strong>₹{cartTotal.toLocaleString('en-IN')}</strong></div><button className="primary-button checkout-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true) }}>Proceed to checkout</button><button className="clear-button" onClick={() => setCartItems([])}>Clear cart</button></>}</aside></div>}
      {checkoutOpen && <div className="checkout-screen"><div className="checkout-header"><button className="back-button" onClick={() => setCheckoutOpen(false)}>&lt;- Back to cart</button><div className="brand-mark">MS</div><span>Secure demo checkout</span></div>{checkoutComplete ? <section className="checkout-card confirmation-card"><div className="confirmation-icon">OK</div><p className="eyebrow">ORDER CONFIRMED</p><h1>Your order is on its way.</h1><p className="muted">Your demo order has been placed successfully. We will notify you as the status changes.</p><strong className="order-number">NX-{String(Date.now()).slice(-5)}</strong><button className="primary-button" onClick={() => { setCheckoutOpen(false); setCheckoutComplete(false); setCartItems([]) }}>Return to dashboard</button></section> : <section className="checkout-layout"><div className="checkout-card"><p className="eyebrow">CHECKOUT</p><h1>Complete your order.</h1><div className="checkout-steps"><span className="step-active">1 Cart</span><span>2 Address</span><span>3 Payment</span><span>4 Review</span></div><label className="checkout-label">Delivery address<input className="checkout-input" placeholder="Street address, city, postal code" /></label><label className="checkout-label">Payment method<select className="checkout-input" defaultValue="cod"><option value="cod">Cash on delivery</option><option value="demo">Demo card payment</option></select></label><button className="primary-button" onClick={() => setCheckoutComplete(true)}>Confirm demo order</button></div><aside className="checkout-summary"><p className="eyebrow">ORDER SUMMARY</p>{cartItems.map(item => <div className="summary-line" key={item.id}><span>{item.name} x {item.quantity}</span><strong>₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}</strong></div>)}<div className="summary-total"><span>Total</span><strong>₹{cartTotal.toLocaleString('en-IN')}</strong></div></aside></section>}</div>}
    </main>
  )
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'))
  const [mode, setMode] = useState('login')
  const isAuthenticated = Boolean(token)

  function login(value) {
    localStorage.setItem('auth_token', value)
    setToken(value)
  }

  function logout() {
    localStorage.removeItem('auth_token')
    setToken(null)
  }

  if (isAuthenticated) return <Dashboard token={token} onLogout={logout} />

  return (
    <main className="auth-page">
      <section className="auth-intro"><div className="brand-mark large">MS</div><p className="eyebrow">LOCAL MICROSERVICES / PHASE 01</p><h1>One calm place to start.</h1><p className="intro-copy">A connected workspace for your Node.js services, React client, and PostgreSQL data layer.</p><div className="feature-list"><span><b>01</b> Secure JWT access</span><span><b>02</b> Container-ready services</span><span><b>03</b> Built for the next module</span></div></section>
      <section className="auth-panel"><div className="panel-heading"><p className="eyebrow">WELCOME BACK</p><h2>{mode === 'login' ? 'Sign in to workspace' : 'Create your workspace account'}</h2><p>Use your local account to access the service console.</p></div><div className="mode-switch"><button className={mode === 'login' ? 'selected' : ''} onClick={() => setMode('login')}>Sign in</button><button className={mode === 'register' ? 'selected' : ''} onClick={() => setMode('register')}>Register</button></div><AuthForm mode={mode} setMode={setMode} onLogin={login} /><p className="endpoint-note">Connected to <strong>{API}</strong></p></section>
    </main>
  )
}
