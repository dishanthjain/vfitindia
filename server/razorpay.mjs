import coupon from '../shared/coupon.json' with { type: 'json' }
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { StringDecoder } from 'node:string_decoder'
import catalog from '../shared/catalog.json' with { type: 'json' }
import states from '../shared/indian-states.json' with { type: 'json' }
import { checkPostalState } from './postal.mjs'
import delivery from '../shared/delivery.json' with { type: 'json' }

import { requiresVaranasiDelivery, isVaranasiPin, deliveryError } from '../shared/service-area.mjs'

class RequestError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function credentials() {
  const key = process.env.RAZORPAY_KEY_ID
  const secret = process.env.RAZORPAY_KEY_SECRET
  if (!secret || !/^rzp_(test|live)_\w+$/.test(key ?? '')) {
    throw new RequestError(503, 'Online payment is currently unavailable.')
  }
  return { key, secret }
}

async function razorpay(path, { key, secret }, body) {
  const response = await fetch('https://api.razorpay.com/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64'),
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw new RequestError(502, 'Razorpay is temporarily unavailable. Please try again.')
  return response.json()
}

const couponCodes = new Set([
  'VFIT@KRISHNA',
  'VFIT@KARTIK',
  'VFIT@KHUSHI',
  'VFIT@SUKRITI',
  'VFIT@AASTHA',
  'VFIT@MEGHA',
  'VFIT@ANSHU',
  'VFIT@ARNAV',
  'VFIT@KARTIKEY',
  'VFIT@SNEHA',
  'VFIT@SHRISHTI',
  'VFIT@SHAILESH',
])

function validCoupon(code) {
  const candidate = typeof code === 'string' ? code.trim().toUpperCase() : ''
  if (!couponCodes.has(candidate)) {
    throw new RequestError(422, 'That coupon code is invalid.')
  }
  return { applied: true, code: candidate }
}

export function checkCoupon(body) {
  return validCoupon(body?.code)
}

function checkoutDetails(body) {
  if (!Array.isArray(body?.items) || !body.items.length || body.items.length > 24) {
    throw new RequestError(400, 'Check your shopping bag and try again.')
  }
  if (body.consent !== true) {
    throw new RequestError(422, 'Confirm the privacy checkbox to continue.')
  }
  const notes = {}
  for (const [key, limit] of Object.entries({ name: 100, email: 160, phone: 10, address: 220, city: 80, state: 80, pin: 6 })) {
    const value = typeof body.customer?.[key] === 'string' ? body.customer[key].trim() : ''
    if (key === 'email' && !value) continue
    if (!value || value.length > limit) throw new RequestError(400, 'Check your contact and delivery details.')
    notes[key] = value
  }
  if ((notes.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notes.email)) || !/^[6-9]\d{9}$/.test(notes.phone) || !/^[1-9]\d{5}$/.test(notes.pin)) {
    throw new RequestError(400, 'Check your email, phone number, and PIN code.')
  }
  if (!states.includes(notes.state)) {
    throw new RequestError(422, 'Select a valid Indian state or union territory.')
  }
  const seen = new Set()
  let subtotal = 0
  let lineCount = 0
  let noteIndex = 1
  let cartNote = ''
  for (const entry of body.items) {
    const product = catalog.find(product => product.id === entry?.id)
    const pack = product?.packOptions?.find(option => option.label === entry.pack)
    const variantValid = product?.packOptions ? Boolean(pack) : entry?.pack === null
    const key = product?.id + ':' + (pack?.label ?? '')
    if (!product || !variantValid || seen.has(key) || !Number.isInteger(entry.quantity) || entry.quantity < 1 || entry.quantity > 100) {
      throw new RequestError(400, 'Check the products and quantities in your bag.')
    }
    seen.add(key)
    const unitPrice = pack?.price ?? product.price
    subtotal += unitPrice * 100 * entry.quantity
    const line = `${product.name}${pack ? ' ' + pack.label : ''} x${entry.quantity} @ INR ${unitPrice}`
    if (cartNote && cartNote.length + line.length + 3 > 240) {
      notes['items_' + noteIndex++] = cartNote
      cartNote = ''
    }
    cartNote += (cartNote ? ' | ' : '') + line
    lineCount += entry.quantity
  }
  notes['items_' + noteIndex] = cartNote
  if (lineCount > 100 || noteIndex > 6) throw new RequestError(400, 'Your bag exceeds the online order limit.')
  if (requiresVaranasiDelivery(body.items.map(item => item.id)) && !isVaranasiPin(notes.pin)) {
    throw new RequestError(422, deliveryError)
  }
  const shipping = subtotal < delivery.freeFromPaise ? delivery.feePaise : 0
  notes.delivery_inr = String(shipping / 100)
  let discount = 0
  if (body.couponCode !== undefined) {
    const { code } = validCoupon(body.couponCode)
    discount = Math.round(subtotal * coupon.percent / 100)
    notes.coupon = `${code} | INR ${(discount / 100).toFixed(2)} discount`
  }
  return { amount: subtotal + shipping - discount, notes }
}

export async function createOrder(body) {
  const details = checkoutDetails(body)
  if (details.amount !== body.expectedAmount) {
    throw new RequestError(409, 'Your total changed. Refresh your bag and try again.')
  }
  const keys = credentials()
  let postalStatus
  try {
    postalStatus = await checkPostalState(details.notes.pin, details.notes.state)
  } catch {
    throw new RequestError(503, 'PIN code verification is temporarily unavailable. Please try again shortly.')
  }
  if (postalStatus === 'unknown-pin') {
    throw new RequestError(422, 'This PIN code could not be found. Check the PIN code and try again.')
  }
  if (postalStatus === 'state-mismatch') {
    throw new RequestError(422, 'This PIN code does not match the selected state. Correct the state or PIN code to continue.')
  }
  const order = await razorpay('orders', keys, {
    ...details, currency: 'INR', receipt: 'vfit_' + randomUUID().replaceAll('-', ''),
  })
  return { orderId: order.id, amount: order.amount, currency: order.currency, key: keys.key }
}

export async function verifyPayment(body) {
  const { orderId, razorpay_order_id, razorpay_payment_id: paymentId, razorpay_signature: signature } = body ?? {}
  if (typeof orderId !== 'string' || !/^order_[a-zA-Z0-9]+$/.test(orderId) || orderId !== razorpay_order_id ||
      typeof paymentId !== 'string' || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
      typeof signature !== 'string' || !/^[a-f0-9]{64}$/i.test(signature)) {
    throw new RequestError(400, 'Payment details could not be verified.')
  }
  const keys = credentials()
  const expected = createHmac('sha256', keys.secret).update(orderId + '|' + paymentId).digest()
  if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) {
    throw new RequestError(400, 'Payment details could not be verified.')
  }
  const [order, payment] = await Promise.all([
    razorpay('orders/' + orderId, keys),
    razorpay('payments/' + paymentId, keys),
  ])
  if (!order.receipt?.startsWith('vfit_') || payment.order_id !== order.id ||
      payment.currency !== 'INR' || order.currency !== 'INR' || payment.amount !== order.amount) {
    throw new RequestError(409, 'Payment does not match the order.')
  }
  if (payment.status === 'authorized' || payment.status === 'created') {
    return { status: 'pending' }
  }
  if (payment.status !== 'captured' || payment.amount_refunded > 0) {
    throw new RequestError(409, 'Payment has not been confirmed. Contact V-FIT with your payment reference.')
  }
  return { status: 'paid', amount: payment.amount, paymentId, orderId }
}

export function post(action) {
  return async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    try {
      if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST')
        throw new RequestError(405, 'Use POST.')
      }
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') {
        throw new RequestError(415, 'Expected JSON.')
      }
      let body = req.body
      if (body === undefined) {
        const decoder = new StringDecoder('utf8')
        let bytes = 0
        let raw = ''
        for await (const chunk of req) {
          const buffer = Buffer.from(chunk)
          bytes += buffer.length
          if (bytes > 16000) throw new RequestError(413, 'Request is too large.')
          raw += decoder.write(buffer)
        }
        body = raw + decoder.end()
      }
      if (Buffer.byteLength(JSON.stringify(body)) > 16000) throw new RequestError(413, 'Request is too large.')
      if (typeof body === 'string') body = JSON.parse(body)
      res.end(JSON.stringify(await action(body)))
    } catch (error) {
      res.statusCode = error instanceof RequestError ? error.status : error instanceof SyntaxError ? 400 : 502
      res.end(JSON.stringify({ error: error instanceof RequestError ? error.message : res.statusCode === 400 ? 'Invalid JSON.' : 'Payment service is temporarily unavailable.' }))
    }
  }
}
