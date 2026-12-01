// Local public-catalog smoke load only; does not certify the full SRS benchmark.
const base = process.env.LOAD_BASE_URL || 'http://localhost:3000'
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) throw new Error('Local target only')
const times = await Promise.all(Array.from({ length: 100 }, async () => {
  const start = performance.now()
  const response = await fetch(base + '/api/associations?limit=50')
  if (!response.ok) throw new Error('Request failed: ' + response.status)
  await response.json()
  return performance.now() - start
}))
times.sort((a, b) => a - b)
console.log(JSON.stringify({ requests: times.length, p95Ms: times[Math.ceil(times.length * 0.95) - 1], within2s: times.filter(x => x <= 2000).length }, null, 2))
