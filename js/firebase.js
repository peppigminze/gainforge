/* ============================================================
   firebase.js — Anschluss an das peppigminze-Konto (pm-cloud.js)
   ------------------------------------------------------------
   Login, Benutzername und Profil laufen über pm-cloud.js (gleich in
   allen peppigminze-Apps, byte-gleich kopiert, nie hier ändern).
   GAINFORGE braucht für seine Speicherschicht (gebündelte Writes,
   Live-Updates, Offline-Cache) direkten Firestore-Zugriff. Dafür
   holen wir uns dieselbe Firebase-Instanz, die pm-cloud.js angelegt
   hat ("pm-cloud"). Das klappt, weil beide dieselben SDK-URLs laden
   und der Browser ES-Module pro URL nur einmal ausführt. Wer die
   SDK-Version ändert, muss sie hier, in pm-cloud.js und in
   service-worker.js gleich halten.

   Private Daten liegen unter apps/gainforge/users/{uid}/… (siehe
   store.js). Der alte Bereich users/{uid} wird nur noch gelesen,
   um Daten beim ersten Login zu übernehmen.
   ============================================================ */

import { initializeApp, getApp, getApps, deleteApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import * as authSdk from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import * as fs from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

export const APP_ID = "gainforge";

/* Nur lokal: ?emu=1 verbindet mit dem Firebase-Emulator (Tests). */
const EMULATOR = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has("emu")
  ? { auth: "http://127.0.0.1:9099", host: "127.0.0.1", port: 8089 }
  : null;

let cloud = null, auth = null, db = null;

/** pm-cloud.js starten und die gemeinsame Firebase-Instanz übernehmen. */
export async function connect() {
  if (cloud) return { cloud, auth, db };
  if (!window.PMCloud) throw new Error("pm-cloud.js fehlt");
  cloud = await window.PMCloud.init({ app: APP_ID, emulator: EMULATOR || undefined });
  const app = getApp("pm-cloud");
  auth = authSdk.getAuth(app);
  db = fs.getFirestore(app);
  await adoptOldSession();
  return { cloud, auth, db };
}

/* Bis v3.6 lief GAINFORGE auf einer eigenen Firebase-Instanz ("[DEFAULT]").
   Wer dort noch angemeldet ist, wird einmalig ins peppigminze-Konto
   übernommen, damit niemand sich neu anmelden muss. */
const SESSION_MOVED_KEY = "gainforge_session_moved";
async function adoptOldSession() {
  try {
    if (localStorage.getItem(SESSION_MOVED_KEY)) return;
    if (!auth.currentUser) {
      const old = getApps().find(a => a.name === "[DEFAULT]") || initializeApp(window.PMCloud.config);
      const oldAuth = authSdk.initializeAuth(old, {
        persistence: [authSdk.indexedDBLocalPersistence, authSdk.browserLocalPersistence],
      });
      if (EMULATOR) authSdk.connectAuthEmulator(oldAuth, EMULATOR.auth, { disableWarnings: true });
      await oldAuth.authStateReady();
      if (oldAuth.currentUser) {
        await authSdk.updateCurrentUser(auth, oldAuth.currentUser);
        await authSdk.signOut(oldAuth);
      }
    }
    localStorage.setItem(SESSION_MOVED_KEY, "1");
  } catch (e) {
    console.warn("Alte Anmeldung nicht übernommen, bitte neu anmelden", e);
  }
}

/* Für den einmaligen Umzug grosser Datenmengen: eine zweite, kurzlebige
   Instanz ohne Offline-Cache (Schreiben über den IndexedDB-Cache ist bei
   tausenden Dokumenten sehr langsam). Gleiche Anmeldung, danach weg. */
export async function withScratchDb(fn) {
  const app = initializeApp(window.PMCloud.config, "gainforge-umzug-" + Date.now());
  try {
    const a = authSdk.initializeAuth(app, { persistence: authSdk.inMemoryPersistence });
    if (EMULATOR) authSdk.connectAuthEmulator(a, EMULATOR.auth, { disableWarnings: true });
    const d = fs.initializeFirestore(app, { localCache: fs.memoryLocalCache(), ignoreUndefinedProperties: true });
    if (EMULATOR) fs.connectFirestoreEmulator(d, EMULATOR.host, EMULATOR.port);
    await authSdk.updateCurrentUser(a, auth.currentUser);
    return await fn(d);
  } finally {
    deleteApp(app).catch(() => {});
  }
}

export const getCloud = () => cloud;
export const getDb = () => db;
export const getAuthInstance = () => auth;
export const { onAuthStateChanged } = authSdk;

export const {
  doc, collection, getDoc, getDocs, getDocFromServer, getDocsFromServer, onSnapshot, writeBatch, serverTimestamp,
} = fs;
