import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, update, set, get, remove } from 'firebase/database'

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

const app = initializeApp(firebaseConfig)
const db = getDatabase(app)

/* ── Device identity ── */
export const DEVICE_ID = 'AL-MUAS-001'
export const DEVICE_SERIAL = 'N-984'
export const DEVICE_NAME = 'Living Room AC'

/* ── Default device state ── */
export const DEVICE_DEFAULTS = {
    power: false,
    temperature: 22,
    mode: 'cool',
    fanSpeed: 'Auto',
    swing: false,
    turbo: false,
}

/* ── References ── */
export const acDeviceRef = ref(db, DEVICE_ID)
export const devicesRef = ref(db, 'devices')

/* ── Write partial updates to AC state ── */
export function updateACDevice(data) {
    return update(acDeviceRef, data).catch((err) => {
        console.warn('Firebase write failed (offline?):', err.message)
    })
}

/* ── Register this device in /devices/{deviceId} ── */
export async function registerDevice() {
    const deviceMetaRef = ref(db, `devices/${DEVICE_ID}`)
    try {
        const snapshot = await get(deviceMetaRef)
        if (!snapshot.exists() || snapshot.val().serialNumber !== DEVICE_SERIAL) {
            await update(deviceMetaRef, {
                deviceId: DEVICE_ID,
                serialNumber: DEVICE_SERIAL,
                name: DEVICE_NAME,
                lastRegistered: Date.now(),
            })
            console.log(`Firebase: updated device ${DEVICE_ID} registry`)
        }
    } catch (err) {
        console.warn('Firebase device registration failed:', err.message)
    }
}

/* ── Initialize the AC state node with defaults if it doesn't exist ── */
export async function initACDeviceIfNeeded() {
    try {
        const snapshot = await get(acDeviceRef)
        if (!snapshot.exists()) {
            await set(acDeviceRef, DEVICE_DEFAULTS)
            console.log(`Firebase: initialized ${DEVICE_ID} with defaults`)
        }
    } catch (err) {
        console.warn('Firebase init check failed:', err.message)
    }
}

/* ── Cleanup old legacy data from Firebase ── */
export async function cleanupLegacyData() {
    const legacyNodes = ['ac_device_001', '001', 'devices/ac_device_001']
    for (const node of legacyNodes) {
        try {
            const nodeRef = ref(db, node)
            const snap = await get(nodeRef)
            if (snap.exists()) {
                await remove(nodeRef)
                console.log(`Firebase Cleanup: removed legacy node "${node}"`)
            }
        } catch (err) {
            console.warn(`Firebase Cleanup failed for "${node}":`, err.message)
        }
    }
}

export { db, ref, onValue }
