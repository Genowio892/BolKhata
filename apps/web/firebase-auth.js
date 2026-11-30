import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, updatePassword } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
window.firebaseStoreApi = {
  load: async (uid) => {
    const snapshot = await getDoc(doc(db, 'users', uid));
    return snapshot.exists() ? snapshot.data()?.appData || null : null;
  },
  save: (uid, data) => setDoc(doc(db, 'users', uid), { appData: data, updatedAt: serverTimestamp() }, { merge: true })
};
window.firebaseAuthApi = {
  submit: async ({ register, name, email, password }) => {
    if (register) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
    } else await signInWithEmailAndPassword(auth, email, password);
  },
  signOut: () => signOut(auth),
  changePassword: (password) => updatePassword(auth.currentUser, password),
  reauthenticate: (password) => signInWithEmailAndPassword(auth, auth.currentUser.email, password),
  friendlyError: (error) => ({
    'auth/wrong-password': 'That password is incorrect.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/user-not-found': 'No account was found for that email.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/network-request-failed': 'Network problem. Check your connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Wait a little and try again.',
    'auth/weak-password': 'Use a password with 6 to 8 digits.',
    'auth/requires-recent-login': 'For security, sign in again before changing your password.'
  })[error.code] || 'Sign in failed. Please try again.'
};

onAuthStateChanged(auth, async (user) => {
  if (user) {
    let cloudData = null;
    try { cloudData = await window.firebaseStoreApi.load(user.uid); }
    catch (error) { console.warn('Firestore read failed; continuing with this device’s saved data.', error); }
    window.activateFirebaseUser?.(user, cloudData);
    await window.bootBolkhata?.();
  } else {
    window.deactivateFirebaseUser?.();
  }
});
