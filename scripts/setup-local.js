import fs from 'node:fs'
import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
function run (command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  if (result.status !== 0) throw new Error('Command failed: ' + command + ' ' + args.join(' '))
}
if (!fs.existsSync('.env')) {
  const env = fs.readFileSync('.env.example', 'utf8')
    .replace('JWT_SECRET=', 'JWT_SECRET=' + randomBytes(48).toString('hex'))
    .replace('DEMO_PASSWORD=', 'DEMO_PASSWORD=' + randomBytes(18).toString('hex'))
  fs.writeFileSync('.env', env, { flag: 'wx', mode: 0o600 })
  console.log('Created private local .env. Demo password is stored there.')
}
run('npm', ['ci'])
process.loadEnvFile('.env')
if (process.env.MONGO_URI?.startsWith('mongodb+srv://')) {
  run('npm', ['run', 'seed', '--', '--atlas'])
} else {
  run('docker', ['compose', 'up', '-d', '--wait'])
  run('npm', ['run', 'seed'])
}
run('node', ['scripts/download-logos.js'])
run('npm', ['run', 'build'])
console.log('Setup complete. Run npm start and open http://localhost:3000.')
