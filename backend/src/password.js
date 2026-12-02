import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

// เก็บเป็น "salt:hash" ด้วย scrypt (มีใน Node อยู่แล้ว)
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':')
  return timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(password, salt, 64))
}
