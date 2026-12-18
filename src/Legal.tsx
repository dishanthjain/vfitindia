import { useState } from 'react'
import { Link } from 'react-router-dom'
import business from '../shared/business.json'
import './legal.css'

export const legalLinks = [
  ['/privacy-policy', 'Privacy Policy'],
  ['/terms-and-conditions', 'Terms & Conditions'],
  ['/refund-and-cancellation', 'Refund & Cancellation'],
] as const

export function BusinessDetails() {
  return <address className="business-details">
    <strong>{business.legalName || business.brand}</strong>
    <span>{business.address || business.city}</span>
    {business.fssaiNumber && <span>FSSAI licence {business.fssaiNumber}</span>}
  </address>
}

export function GrievanceDetails() {
  const email = business.grievanceEmail || business.supportEmail
  return <div className="business-details">
    <strong>{business.grievanceOfficer ? `Grievance Officer · ${business.grievanceOfficer}` : 'Complaints and privacy requests'}</strong>
    {business.grievanceOfficer && business.grievanceDesignation && <span>{business.grievanceDesignation}</span>}
    <a href={`mailto:${email}`}>{email}</a>
    <a href={`tel:${(business.grievancePhone || business.supportPhone).replace(/ +/g, '')}`}>{business.grievancePhone || business.supportPhone}</a>
  </div>
}

export function LegalPage({ page }: { page: 'privacy' | 'terms' | 'refund' }) {
  const title = legalLinks[{ privacy: 0, terms: 1, refund: 2 }[page]][1]
  return <article className="legal-page section-wrap">
    <h1>{title}</h1>
    {page === 'privacy' && <>
      <h2>Information used to fulfil your order</h2>
      <p>V-FIT uses your name, phone number and delivery address to deliver your order and help with order issues. You can also provide an email address for order-related contact. We process cart items, coupon status, order totals and payment references to handle purchases and refunds.</p>
      <h2>Who receives this information</h2>
      <p>Razorpay processes your payment and stores order details, including delivery information. Enter your payment credentials directly in Razorpay Checkout. V-FIT does not receive your full card number or UPI PIN. We send only the PIN code to the postal lookup service to check the state, and share the details needed for delivery with whoever fulfils the order.</p>
      <h2>Cookies and retention</h2>
      <p>V-FIT stores your cookie notice preference in this browser. The storefront code includes no optional analytics or advertising tags. Razorpay loads when you proceed to payment and may use cookies needed for its checkout. Order records are kept for fulfilment, support and applicable accounting, tax and legal requirements.</p>
      <h2>Your choices and requests</h2>
      <p>Contact us to request access, correction or deletion of personal data, withdraw consent or raise a complaint. Some records may need to be kept for legal obligations or open disputes. Please share your order reference and avoid sending payment credentials by email.</p>
    </>}
    {page === 'terms' && <>
      <h2>Orders and prices</h2>
      <p>Prices are in Indian rupees. Checkout shows the product subtotal, delivery charge, any coupon discount and the final amount before payment. A coupon applies to the product subtotal. Delivery eligibility and the free-delivery threshold are based on the subtotal before discounts.</p>
      <h2>Delivery and payment</h2>
      <p>Tofu, soy milk, almond milk and vegan thandai are available only for eligible Varanasi PIN codes. Check your address and phone number before paying. Payment is processed by Razorpay. Keep the payment reference for order enquiries.</p>
      <h2>Product information and complaints</h2>
      <p>Review each pack’s ingredient, allergen and storage information. For cancellations, damaged goods or refunds, see our <Link to="/refund-and-cancellation">Refund & Cancellation policy</Link>. These terms preserve your rights under applicable Indian consumer law.</p>
      <p>We acknowledge consumer complaints within 48 hours and resolve them within one month of receipt.</p>
    </>}
    {page === 'refund' && <>
      <h2>Cancel an order</h2>
      <p>Contact V-FIT with your order or payment reference as soon as possible. Orders cancelled before dispatch are eligible for a full refund. Once dispatched, a change-of-mind cancellation may be unavailable for perishable products.</p>
      <h2>Damaged, incorrect or undelivered orders</h2>
      <p>Contact us if items arrive damaged, spoiled, incorrect, or fail to arrive. Include your order reference, what went wrong, and photos if available. We’ll assess the issue and arrange an appropriate replacement or refund. Your statutory rights still apply.</p>
      <h2>How refunds are issued</h2>
      <p>Approved refunds are issued to the original payment method. We’ll confirm when your refund is initiated. The time it takes to appear can vary by bank or payment provider.</p>
    </>}
    <section className="legal-contact"><BusinessDetails/><GrievanceDetails/></section>
    <nav className="legal-links" aria-label="Store policies">{legalLinks.map(([url, label]) => <Link key={url} to={url}>{label}</Link>)}</nav>
  </article>
}

const cookiePreference = 'vfit-cookie-preference'

export function CookieNotice({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const [acknowledged, setAcknowledged] = useState(() => {
    try { return localStorage.getItem(cookiePreference) === 'essential-only' } catch { return false }
  })
  if (acknowledged && !opened) return null
  return <aside className="cookie-notice" aria-label="Cookie preferences">
    <div><strong>Cookie preferences</strong><p>V-FIT uses browser storage to remember this choice. Optional analytics and advertising are off. Razorpay may use its own cookies during payment. <Link to="/privacy-policy">Privacy Policy</Link></p></div>
    <button type="button" className="button primary" onClick={() => {
      try { localStorage.setItem(cookiePreference, 'essential-only') } catch { /* Continue without storage. */ }
      setAcknowledged(true)
      onClose()
    }}>Continue with essentials</button>
  </aside>
}
