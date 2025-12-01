import {
	getAuth,
	signInWithEmailAndPassword,
	signInWithCustomToken,
	signOut,
	onAuthStateChanged,
	signInWithPopup,
	GoogleAuthProvider,
  sendPasswordResetEmail,
  confirmPasswordReset,
  validatePassword,
	updatePassword,
	deleteUser
} from 'firebase/auth';
import app from '../firebase/firebaseConfig';
import { updateUser } from './users';

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const loginWithEmail = async (email, password) => {
	const userCred = await signInWithEmailAndPassword(auth, email, password);
	return userCred.user;
};

export const loginWithCustomToken = async (token) => {
	const userCred = await signInWithCustomToken(auth, token);
	return userCred.user;
};

export const resetPassword = async (email) => {
  await sendPasswordResetEmail(auth, email);
}

export const setNewPassword = async (password) => {
	let user = auth.currentUser;
	if (!user) throw new Error("User not logged in");
	await updatePassword(user, password);
};

export const validatePass = async (password) => {
  const status = await validatePassword(auth, password)
  if (status.isValid) return true;
  
  const error = [];
  if (!status.containsLowercaseLetter) error.push('Password must contain lowercase letter');
  if (!status.containsUppercaseLetter) error.push('Password must contain uppercase letter');
  if (!status.containsNumericCharacter) error.push('Password must contain a number');
  if (!status.containsNonAlphanumericCharacter) error.push('Password must have a special character');
  if (!status.meetsMaxPasswordLength) error.push('Password must be atleast 8 characters');

  throw new Error(error.join(', '));
}

export const confirmReset = async (code, password) => {
  await confirmPasswordReset(auth, code, password);
}

export const firebaseLogout = async () => {
	await signOut(auth);
};

export const onFirebaseAuthChange = (callback) => {
	return onAuthStateChanged(auth, callback);
};

export const getFirebaseIdToken = async () => {
	const user = auth.currentUser;
	if (!user) throw new Error('User not logged in');
	return await user.getIdToken();
};

export const loginWithGooglePopup = async () => {
	const result = await signInWithPopup(auth, googleProvider);
	return result.user;
};

export const deleteUserFirebase = async () => {
	const user = auth.currentUser;
	if (!user) throw new Error("User not logged in");
	await deleteUser(user);
};
