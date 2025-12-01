import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import SignupForm from '../components/forms/SignupForm';
import { useAuth } from '../contexts/AuthContext';
import { authDataFunctions, firebaseDataFunctions } from '../data';
import { PROFILE_STATUS } from '../helpers/constants';

const Signup = () => {
	const navigate = useNavigate();
	const { setMongoUser } = useAuth();

	const handleSignupSuccess = async ({ user, token }) => {
		await firebaseDataFunctions.loginWithCustomToken(token);
		const idToken = await firebaseDataFunctions.getFirebaseIdToken();
		const userProfile = await authDataFunctions.loginUser({
			email: user.email,
			idToken,
		});
		setMongoUser(userProfile);
		switch (user.profileStatus) {
			case PROFILE_STATUS.PENDING:
				navigate('/approval-pending');
				break;
			case PROFILE_STATUS.REJECTED:
				navigate('/account-rejected');
				break;
			default:
				navigate('/');
				break;
		}
	};

	const handleGoogleSignup = async () => {
		try {
			const firebaseUser =
				await firebaseDataFunctions.loginWithGooglePopup();
			const idToken = await firebaseDataFunctions.getFirebaseIdToken();
			const user = await authDataFunctions.loginUser({
				email: firebaseUser.email,
				idToken,
			});
			setMongoUser(user);
			switch (user.profileStatus) {
				case PROFILE_STATUS.PENDING:
					navigate('/approval-pending');
					break;
				case PROFILE_STATUS.REJECTED:
					navigate('/account-rejected');
					break;
				default:
					navigate('/');
					break;
			}
		} catch (error) {
			console.log('Google signup failed:', error);
		}
	};

	return (
		<div className='self-center p-5 my-5 shadow-xl rounded-xs w-md'>
			<h2 className='text-lg font-semibold mb-3'>Sign Up</h2>
      <hr className='border border-gray-300 mb-1' />
			<SignupForm
				onSuccess={handleSignupSuccess}
				onGoogleSignup={handleGoogleSignup}
			/>
			<p>
				Already have an account? <Link to='/login' className='font-medium text-blue-600 dark:text-blue-500 hover:font-bold'>Log in</Link>
			</p>
		</div>
	);
};

export default Signup;
