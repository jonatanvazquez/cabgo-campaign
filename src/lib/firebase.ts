import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app'
import { getAuth, Auth } from 'firebase/auth'

// Firebase configuration for apphive-inc
const firebaseConfig = {
  apiKey: 'AIzaSyAujcu3IYupt3TsojRRloaq3Ru5UzAZowI',
  authDomain: 'apphive-inc.firebaseapp.com',
  databaseURL: 'https://apphive-inc.firebaseio.com',
  projectId: 'apphive-inc',
  storageBucket: 'apphive-inc.appspot.com',
  messagingSenderId: '986623900643',
  appId: '1:986623900643:web:21a54cf35024159f71fed6',
}

// Initialize Firebase
let app: FirebaseApp
let auth: Auth

export const getFirebaseApp = (): FirebaseApp => {
  if (!app) {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig)
    } else {
      app = getApp()
    }
  }
  return app
}

export const getFirebaseAuth = (): Auth => {
  if (!auth) {
    auth = getAuth(getFirebaseApp())
  }
  return auth
}

// Get auth header for server requests
export const getAuthHeaderForRequest = async (): Promise<{ authorization?: string }> => {
  const auth = getFirebaseAuth()
  const user = auth.currentUser

  if (!user) {
    return {}
  }

  try {
    const token = await user.getIdToken()
    return { authorization: `Bearer ${token}` }
  } catch (error) {
    console.error('Error getting auth token:', error)
    return {}
  }
}
