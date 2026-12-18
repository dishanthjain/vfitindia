import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import applyCoupon from './api/apply-coupon.js'
import createOrder from './api/create-order.js'
import verifyPayment from './api/verify-payment.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'RAZORPAY_')
  for (const [key, value] of Object.entries(env)) process.env[key] ??= value

  return {
    plugins: [react(), {
      name: 'vfit-payment-api',
      configureServer(server) {
        server.middlewares.use('/api/apply-coupon', applyCoupon)
        server.middlewares.use('/api/create-order', createOrder)
        server.middlewares.use('/api/verify-payment', verifyPayment)
      },
    }],
  }
})
