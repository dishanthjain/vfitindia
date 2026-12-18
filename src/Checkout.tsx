import coupon from '../shared/coupon.json'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './checkout.css'
import { requiresVaranasiDelivery, isVaranasiPin, deliveryError } from '../shared/service-area.mjs'
import states from '../shared/indian-states.json'
import deliveryRules from '../shared/delivery.json'
import { loadRazorpay, post, type PaymentResult, type RazorpayOrder } from './razorpay'

type Item = {
  key: string
  product: { id: number; name: string; image: string }
  packSize?: string
  unitPrice: number
}

export function cartTotals(items: Item[]) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice, 0)
  const delivery = items.length > 0 && Math.round(subtotal * 100) < deliveryRules.freeFromPaise ? deliveryRules.feePaise / 100 : 0
  return { subtotal, delivery, total: subtotal + delivery }
}

const money = (amount: number) => `₹${amount.toFixed(2)}`

export default function Checkout({ items, onPaid }: { items: Item[]; onPaid: () => void }) {
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  const [consented, setConsented] = useState(false)
  const [pin, setPin] = useState('')
  const localDelivery = requiresVaranasiDelivery(items.map(item => item.product.id))
  const pinError = localDelivery && /^[1-9][0-9]{5}$/.test(pin) && !isVaranasiPin(pin)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [receipt, setReceipt] = useState<{ paymentId: string; amount: number }>()
  const [pending, setPending] = useState<(PaymentResult & { orderId: string })>()
  const { subtotal, delivery, total } = cartTotals(items)
  const discountPaise = appliedCoupon ? Math.round(Math.round(subtotal * 100) * coupon.percent / 100) : 0
  const payablePaise = Math.round(total * 100) - discountPaise
  const lines = new Map<string, { item: Item; quantity: number }>()
  for (const item of items) {
    const line = lines.get(item.key)
    if (line) line.quantity += 1
    else lines.set(item.key, { item, quantity: 1 })
  }

  async function applyCoupon(code: string) {
    setCheckingCoupon(true)
    setCouponMessage('')
    try {
      await post<{ applied: boolean }>('/api/apply-coupon', { code })
      setAppliedCoupon(code)
      setCouponMessage('8% off applied.')
    } catch (error) {
      setCouponMessage(error instanceof Error ? error.message : 'Could not check the coupon.')
    } finally {
      setCheckingCoupon(false)
    }
  }

  async function confirmPayment(details: PaymentResult & { orderId: string }) {
    setBusy(true)
    setMessage('')
    try {
      const result = await post<{ status: 'pending' } | { status: 'paid'; amount: number; paymentId: string }>('/api/verify-payment', details)
      if (result.status === 'pending') {
        setMessage('Razorpay is still confirming your payment. Check the status again shortly.')
        return
      }
      setReceipt(result)
      setPending(undefined)
      onPaid()
    } catch {
      setMessage('We could not confirm your payment yet. Check payment status again. If this continues, contact V-FIT with the reference below.')
    } finally {
      setBusy(false)
    }
  }

  async function startPayment(form: HTMLFormElement) {
    const customer = Object.fromEntries(new FormData(form))
    if (localDelivery && !isVaranasiPin(String(customer.pin))) {
      setMessage(deliveryError)
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const order = await post<RazorpayOrder>('/api/create-order', {
        items: [...lines.values()].map(({ item, quantity }) => ({
          id: item.product.id, pack: item.packSize ?? null, quantity,
        })),
        customer,
        consent: consented,
        expectedAmount: payablePaise,
        couponCode: appliedCoupon || undefined,
      })
      const Razorpay = await loadRazorpay()
      let submitted = false
      const checkout = new Razorpay({
        key: order.key,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'V-FIT',
        prefill: { name: String(customer.name), email: String(customer.email || ''), contact: '+91' + customer.phone },
        handler(result) {
          submitted = true
          const details = { ...result, orderId: order.orderId }
          setPending(details)
          void confirmPayment(details)
        },
        modal: { ondismiss() { if (!submitted) setBusy(false) } },
      })
      checkout.open()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to open payment. Please try again.')
      setBusy(false)
    }
  }

  return <section className="section-wrap vfit-checkout">
    <Link to="/shop">← Return to shop</Link>
    <h1>Checkout</h1>
    {receipt ? <div className="checkout-panel" role="status">
      <h2>Payment confirmed</h2>
      <p>{money(receipt.amount / 100)} paid. Reference {receipt.paymentId}.</p>
      <Link className="button primary" to="/shop">Continue shopping</Link>
    </div> : items.length === 0 ? <div className="checkout-panel">
      <h2>Your bag is empty</h2>
      <Link className="button primary" to="/shop">Browse products</Link>
    </div> : <>
      
      <div className="checkout-grid">
        <form className="checkout-panel" onSubmit={event => {
          event.preventDefault()
          if (consented && !busy && !pending && !checkingCoupon) void startPayment(event.currentTarget)
        }}>
          <h2>Contact</h2>
          <label>Email for order updates (optional)<input type="email" name="email" autoComplete="email" maxLength={160} /></label>
          <h2>Delivery</h2>
          <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>Street address<input name="address" autoComplete="street-address" maxLength={220} required /></label>
          <div className="checkout-fields">
            <label>City<input name="city" autoComplete="address-level2" maxLength={80} required /></label>
            <label>State or union territory
              <select name="state" autoComplete="address-level1" defaultValue="" required onChange={() => setMessage('')}>
                <option value="" disabled>Select state</option>
                {states.map(state => <option key={state}>{state}</option>)}
              </select>
            </label>
            <label>PIN code<input inputMode="numeric" pattern="[1-9][0-9]{5}" name="pin" autoComplete="postal-code" maxLength={6} value={pin} onChange={event => { setPin(event.target.value); setMessage('') }} aria-invalid={pinError || undefined} aria-describedby={localDelivery ? "local-delivery-status" : undefined} required /></label>
            <label>Phone (+91)<input type="tel" pattern="[6-9][0-9]{9}" name="phone" autoComplete="tel-national" maxLength={10} required /></label>
          </div>
          {localDelivery && <p id="local-delivery-status" aria-live="polite" className="delivery-note">
            {pinError ? deliveryError : 'Your bag contains products available only in Varanasi, Uttar Pradesh. Enter an eligible Varanasi PIN code.'}
          </p>}
          {message && !pending && <p role="alert">{message}</p>}
          <h2>Shipping method</h2>
          <p>Standard delivery · {delivery ? money(delivery) : 'Free'}</p>
          <h2>Payment</h2>
          <p>Razorpay</p>
          {!pending && <>
            <label className="checkout-consent">
              <input type="checkbox" checked={consented} required onChange={event => setConsented(event.target.checked)} />
              <span>I agree that V-FIT may use my contact and delivery details to process and deliver this order, as described in the <Link to="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</Link>.</span>
            </label>
            <p className="checkout-policy-links"><Link to="/terms-and-conditions" target="_blank" rel="noopener">Terms &amp; Conditions</Link> · <Link to="/refund-and-cancellation" target="_blank" rel="noopener">Refund &amp; Cancellation</Link></p>
          </>}
          {pending ? <>
            <button className="button primary" type="button" disabled={busy} onClick={() => void confirmPayment(pending)}>
              {busy ? 'Confirming payment…' : 'Check payment status'}
            </button>
            <p>Payment reference {pending.razorpay_payment_id}</p>
          </> : <button className="button primary" type="submit" disabled={busy || checkingCoupon || (localDelivery && !isVaranasiPin(pin))}>{busy ? 'Checking delivery…' : 'Continue to payment'}</button>}
          {message && pending && <p role="status">{message}</p>}
        </form>
        <aside className="checkout-panel" aria-label="Order summary">
          <h2>Order summary</h2>
          {[...lines.values()].map(({ item, quantity }) => <div className="checkout-line checkout-product" key={item.key}>
            <img src={item.product.image} alt={item.product.name} />
            <span>{item.product.name}{item.packSize && ` · ${item.packSize}`} × {quantity}</span>
            <strong>{money(item.unitPrice * quantity)}</strong>
          </div>)}
          <div className="checkout-coupon">
            <label>Coupon code<input value={couponInput} maxLength={64} autoComplete="off" spellCheck={false}
              disabled={busy || !!pending || checkingCoupon || !!appliedCoupon}
              onChange={event => { setCouponInput(event.target.value); setCouponMessage('') }}
              onKeyDown={event => {
                if (event.key === 'Enter' && !busy && !pending && !checkingCoupon && couponInput.trim()) {
                  event.preventDefault()
                  void applyCoupon(couponInput.trim())
                }
              }} /></label>
            {appliedCoupon ? <button className="button" type="button" disabled={busy || !!pending} onClick={() => {
              setAppliedCoupon('')
              setCouponMessage('')
            }}>Remove coupon</button> :
              <button className="button" type="button" disabled={busy || !!pending || checkingCoupon || !couponInput.trim()} onClick={() => void applyCoupon(couponInput.trim())}>
                {checkingCoupon ? 'Checking…' : 'Apply coupon'}
              </button>}
            {couponMessage && <p role="status">{couponMessage}</p>}
          </div>
          <div className="checkout-line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="checkout-line"><span>Delivery</span><span>{delivery ? money(delivery) : 'Free'}</span></div>
          {appliedCoupon && <div className="checkout-line"><span>Coupon (8% off)</span><span>−{money(discountPaise / 100)}</span></div>}
          <div className="checkout-line checkout-total"><strong>Total payable</strong><strong>{money(payablePaise / 100)}</strong></div>
        </aside>
      </div>
    </>}
  </section>
}
