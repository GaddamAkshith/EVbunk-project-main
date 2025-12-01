import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

try {
	if (process.env.FIREBASE_PRIVATE_KEY) {
		admin.initializeApp({
			credential: admin.credential.cert({
				projectId: process.env.FIREBASE_PROJECT_ID,
				clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
				privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/gm, '\n'),
			}),
		});
	} else {
		console.warn('FIREBASE_PRIVATE_KEY not found. Firebase admin not initialized.');
	}
} catch (error) {
	console.error('Error initializing Firebase admin:', error.message);
}

export default admin;
