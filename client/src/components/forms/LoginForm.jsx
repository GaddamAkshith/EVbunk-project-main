import React, { useState, useRef } from 'react';
import Input from '../common/Input';
import { validationMethods } from '../../helpers/validations';
import { firebaseDataFunctions } from '../../data';

const LoginForm = ({ onSuccess, onGoogleLogin }) => {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');

	const emailRef = useRef(null);
	const passwordRef = useRef(null);

	const handleSubmit = async (event) => {
		event.preventDefault();

		try {
			validationMethods.isValidEmail(email);
		} catch (e) {
			emailRef.current?.focus();
			setError(e.message);
			return;
		}

		try {
			validationMethods.isValidPassword(password);
			firebaseDataFunctions.validatePass(password);
		} catch (e) {
			passwordRef.current?.focus();
			setError(e.message);
			return;
		}

		try {
			await onSuccess({ email, password });
		} catch (e) {
			setError(e.message);
			return;
		}

		setError('');
	};

	return (
		<form onSubmit={handleSubmit}>
			<p
				className={`${
					!error && 'invisible'
				} bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}
			>
				{error ? error : 'No Error'}
			</p>
			<Input
				ref={emailRef}
				label='Email'
				name='email'
				type='email'
				value={email}
				onChange={(event) => setEmail(event.target.value)}
				autoComplete='email'
			/>
			<Input
				ref={passwordRef}
				label='Password'
				name='password'
				type='password'
				value={password}
				onChange={(event) => setPassword(event.target.value)}
				autoComplete='current-password'
			/>
			<br></br>
			<button
				type='submit'
				className='block w-full focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2'
			>
				Log In
			</button>
			<button
				type='button'
				className='inline-flex items-center justify-center w-full border border-gray-300 focus:outline-none hover:bg-gray-300 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2'
				onClick={onGoogleLogin}
			>
				Log in with Google
				<svg
					className='w-4 h-4 ms-2'
					aria-hidden='true'
					xmlns='http://www.w3.org/2000/svg'
					fill='currentColor'
					viewBox='0 0 18 19'
				>
					<path
						fillRule='evenodd'
						d='M8.842 18.083a8.8 8.8 0 0 1-8.65-8.948 8.841 8.841 0 0 1 8.8-8.652h.153a8.464 8.464 0 0 1 5.7 2.257l-2.193 2.038A5.27 5.27 0 0 0 9.09 3.4a5.882 5.882 0 0 0-.2 11.76h.124a5.091 5.091 0 0 0 5.248-4.057L14.3 11H9V8h8.34c.066.543.095 1.09.088 1.636-.086 5.053-3.463 8.449-8.4 8.449l-.186-.002Z'
						clipRule='evenodd'
					/>
				</svg>
			</button>
		</form>
	);
};

export default LoginForm;
