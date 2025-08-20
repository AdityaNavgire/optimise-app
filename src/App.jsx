import React, { Suspense, lazy, useCallback } from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Cart = lazy(() => import('./pages/Cart.jsx'))

const App = () => {
  const preloadDashboard = useCallback(() => {
    import('./pages/Dashboard.jsx')
  }, [])

  const preloadCart = useCallback(() => {
    import('./pages/Cart.jsx')
  }, [])

  return (
    <div>
      <nav style={{ display: 'flex', gap: '12px', padding: '12px' }}>
        <Link to="/dashboard" onMouseEnter={preloadDashboard} onFocus={preloadDashboard}>Dashboard</Link>
        <Link to="/cart" onMouseEnter={preloadCart} onFocus={preloadCart}>Cart</Link>
      </nav>
      <Suspense fallback={<div style={{ padding: '12px' }}>Loading…</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App