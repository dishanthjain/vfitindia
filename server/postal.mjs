function normalize(value) {
  return typeof value === 'string'
    ? value.toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '')
    : ''
}

const aliases = new Map([
  ['newdelhi', 'delhi'],
  ['nctofdelhi', 'delhi'],
  ['nationalcapitalterritoryofdelhi', 'delhi'],
  ['orissa', 'odisha'],
  ['uttaranchal', 'uttarakhand'],
  ['pondicherry', 'puducherry'],
  ['andamannicobarislands', 'andamanandnicobarislands'],
  ['dadraandnagarhaveli', 'dadraandnagarhavelianddamananddiu'],
  ['damananddiu', 'dadraandnagarhavelianddamananddiu'],
])

export async function checkPostalState(pin, selectedState) {
  const response = await fetch('https://api.postalpincode.in/pincode/' + pin, {
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  })
  if (!response.ok) throw new Error('Postal lookup unavailable')
  const payload = await response.json()
  const result = Array.isArray(payload) ? payload[0] : payload
  if (result?.Status === 'Error' && /^no records found\.?$/i.test(result.Message?.trim() ?? '')) {
    return 'unknown-pin'
  }
  if (result?.Status !== 'Success' || !Array.isArray(result.PostOffice)) {
    throw new Error('Invalid postal lookup result')
  }
  const states = result.PostOffice.flatMap(office => {
    if (String(office?.Pincode) !== pin) return []
    const state = normalize(office.State)
    return state ? [aliases.get(state) ?? state] : []
  })
  if (!states.length) throw new Error('Postal lookup did not return a state')
  return states.includes(normalize(selectedState)) ? 'match' : 'state-mismatch'
}
