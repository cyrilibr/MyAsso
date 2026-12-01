import { spawn } from 'node:child_process'
const options = { stdio: 'inherit', shell: process.platform === 'win32' }
const children = [spawn('npm', ['run', 'dev'], options), spawn('npm', ['run', 'dev:client'], options)]
let closing = false
function stop (code = 0) {
  if (closing) return
  closing = true
  for (const child of children) child.kill()
  process.exitCode = code
}
for (const child of children) {
  child.on('error', () => stop(1))
  child.on('exit', code => stop(code || 0))
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
