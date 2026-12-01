export function errorHandler (err, _req, res, _next) {
  if (err?.code === 11000) return res.status(409).json({ error: true, code: 'DUPLICATE', message: 'Resource already exists' })
  if (['ValidationError', 'CastError'].includes(err?.name)) return res.status(400).json({ error: true, code: 'VALIDATION_ERROR', message: 'Invalid input' })
  const candidate = err?.status ?? err?.statusCode
  const status = Number.isInteger(candidate) && candidate >= 400 && candidate <= 599 ? candidate : 500
  const code = status >= 500 ? 'INTERNAL_ERROR' : (typeof err?.code === 'string' ? err.code : 'REQUEST_ERROR')
  const message = status >= 500 ? 'Internal Server Error' : (err?.message || 'Invalid request')
  res.status(status).json({ error: true, code, message })
}
