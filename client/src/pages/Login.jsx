import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import LoginForm from '../components/forms/LoginForm';
import { useAuth } from '../contexts/AuthContext';
import { authDataFunctions, firebaseDataFunctions } from '../data';
import { PROFILE_STATUS } from '../helpers/constants';

const Login = () => {
	const navigate = useNavigate();
	const { setMongoUser } = useAuth();

	const handleLoginSuccess = async ({ email, password }) => {
    try {
      await firebaseDataFunctions.loginWithEmail(email, password);
    }
    catch(e) {
      throw Error("Username or password is incorrect.");
    }

		const idToken = await firebaseDataFunctions.getFirebaseIdToken();
		const user = await authDataFunctions.loginUser({ email, idToken });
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
	};

	const handleGoogleLogin = async () => {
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
			console.log('Google login failed:', error);
		}
	};

	return (
		<div className='self-center p-5 my-5 shadow-xl rounded-xs w-md'>
			<h2 className='text-lg font-semibold mb-3'>Log In</h2>
      <hr className='border border-gray-300 mb-1'/>
			<LoginForm
				onSuccess={handleLoginSuccess}
				onGoogleLogin={handleGoogleLogin}
			/>

      <p className='mb-2'>
        <Link to='/forgot-password' className='font-medium text-blue-600 dark:text-blue-500 hover:font-bold'>
        Forgot Password?
        </Link>
      </p>

			<p>
				Don't have an account? <Link to='/signup' className='font-medium text-blue-600 dark:text-blue-500 hover:font-bold'>Sign up</Link>
			</p>
		</div>
	);
};

export default Login;
