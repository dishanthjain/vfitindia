export type PaymentResult = {
  razorpay_order_id: string
  razorpay_payment_id: string
  razorpay_signature: string
}

export type RazorpayOrder = { key: string; orderId: string; amount: number; currency: string }

type CheckoutOptions = {
  key: string
  order_id: string
  amount: number
  currency: string
  name: string
  prefill: { name: string; email: string; contact: string }
  handler: (result: PaymentResult) => void
  modal: { ondismiss: () => void }
}
type Razorpay = new (options: CheckoutOptions) => { open: () => void }
declare global { interface Window { Razorpay?: Razorpay } }

let loading: Promise<Razorpay> | undefined

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  loading ??= new Promise<Razorpay>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    const failure = () => {
      window.clearTimeout(timer)
      script.remove()
      loading = undefined
      reject(new Error('Razorpay Checkout could not load. Please try again.'))
    }
    const timer = window.setTimeout(failure, 15000)
    script.onerror = failure
    script.onload = () => {
      if (!window.Razorpay) return failure()
      window.clearTimeout(timer)
      resolve(window.Razorpay)
    }
    document.head.append(script)
  })
  return loading
}

export async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => undefined)
  if (!response.ok || !result) {
    throw new Error(result?.error ?? 'The payment service is temporarily unavailable.')
  }
  return result
}
