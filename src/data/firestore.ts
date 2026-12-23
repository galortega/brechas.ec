import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'

interface FirebaseAppletConfig {
  projectId: string
  firestoreDatabaseId?: string
}

let cachedDb: Firestore | null | undefined

function readConfig(): FirebaseAppletConfig | null {
  try {
    const raw = readFileSync(resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8')
    return JSON.parse(raw) as FirebaseAppletConfig
  } catch {
    return null
  }
}

export function getAdminFirestore(): Firestore | null {
  if (cachedDb !== undefined) return cachedDb
  const cfg = readConfig()
  const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || cfg?.projectId
  const databaseId = process.env.FIRESTORE_DATABASE_ID || cfg?.firestoreDatabaseId || 'brechas-ec-db'
  if (!projectId) {
    cachedDb = null
    return null
  }
  try {
    const app = getApps().length ? getApps()[0]! : initializeApp({ projectId })
    cachedDb = getFirestore(app, databaseId)
    return cachedDb
  } catch {
    cachedDb = null
    return null
  }
}
