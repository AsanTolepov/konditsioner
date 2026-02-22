import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, update, set, get, remove } from 'firebase/database'

const firebaseConfig = {
    apiKey: 'AIzaSyAylfxkMaAvm-hpyRfBzpWLXa_3HGd1hsc',
    authDomain: 'al-moas.firebaseapp.com',
    databaseURL: 'https://al-moas-default-rtdb.firebaseio.com',
    projectId: 'al-moas',
    storageBucket: 'al-moas.firebasestorage.app',
    messagingSenderId: '885870417880',
    appId: '1:885870417880:web:61e0639a92d873085704ad',
    measurementId: 'G-49H30E1CF0',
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
