import { createDecipheriv, privateDecrypt, constants } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const keyPath = process.env.AVISOS_KEY || join(homedir(), '.config/brechas.ec/avisos.pem')
const privateKey = readFileSync(keyPath, 'utf8')
const cfg = JSON.parse(readFileSync(resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8'))

const app = initializeApp({ projectId: cfg.projectId })
const db = getFirestore(app, cfg.firestoreDatabaseId || 'brechas-ec-db')

const snap = await db.collection('avisos').orderBy('createdAt', 'desc').limit(50).get()
if (snap.empty) {
  console.log('No hay avisos cifrados pendientes.')
  process.exit(0)
}

for (const doc of snap.docs) {
  const { payload, createdAt } = doc.data()
  const raw = Buffer.from(payload, 'base64')
  const wrappedKey = raw.subarray(0, 384)
  const iv = raw.subarray(384, 396)
  const ciphertext = raw.subarray(396, raw.length - 16)
  const tag = raw.subarray(raw.length - 16)
  const aesKey = privateDecrypt(
    { key: privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
    wrappedKey,
  )
  const decipher = createDecipheriv('aes-256-gcm', aesKey, iv)
  decipher.setAuthTag(tag)
  const plain = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8')
  console.log(`\n=== ${doc.id} (${createdAt}) ===\n${plain}\n`)
}
