import React, { useRef, useState } from 'react';
import Input from '../common/Input';
import Select from '../common/Select';
import { authDataFunctions, firebaseDataFunctions } from '../../data';
import { validationMethods } from '../../helpers/validations';

const SignupForm = ({ onSuccess, onGoogleSignup }) => {
	const [form, setForm] = useState({
		email: '',
		password: '',
		reenterPassword: '',
		firstName: '',
		lastName: '',
		role: 'user',
	});
	const [error, setError] = useState('');

  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const roleRef = useRef(null);


	const handleChange = (event) => {
		setForm({ ...form, [event.target.name]: event.target.value });
	};

	const handleSubmit = async (event) => {
		event.preventDefault();

		try {
			validationMethods.isValidName(form.firstName, 'First Name');
    }
    catch(e) {
      firstNameRef.current?.focus();
			setError(e.message);
      return;
    }

    try {
			validationMethods.isValidName(form.lastName, 'Last Name');
    }
    catch(e) {
      lastNameRef.current?.focus();
			setError(e.message);
      return;
    }

    try {
			validationMethods.isValidEmail(form.email);
    }
    catch(e) {
      emailRef.current?.focus();
			setError(e.message);
      return;
    }

    try {
      validationMethods.isValidPassword(form.password);
      firebaseDataFunctions.validatePass(form.password);
    }
    catch(e) {
      passwordRef.current?.focus();
			setError(e.message);
      return;
    }

		if (form.password !== form.reenterPassword) {
      confirmPasswordRef.current?.focus();
			setError('Passwords do not match!');
      return;
    }


    if (form.role === 'admin') {
      roleRef.current?.focus();
			setError('Creating an admin account is not allowed.');
      return;
    }

    try {
			validationMethods.isValidRole(form.role);
    }
    catch(e) {
      roleRef.current?.focus();
			setError(e.message);
      return;
    }

		try {
			const response = await authDataFunctions.signupUser({
				email: form.email,
				password: form.password,
				firstName: form.firstName,
				lastName: form.lastName,
				role: form.role,
			});

      await onSuccess(response);
		} 
    catch(e) {
			if (e.name === "AxiosError")
				setError(e.response?.data?.message);
			else
				setError(e.message);
      return;
		}

		setError('');
	};

	return (
		<form onSubmit={handleSubmit}>
      <p className={`${!error && 'invisible'} bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}>{error ? error : 'No Error'}</p>
			<Input
        ref={firstNameRef}
				label='First Name'
				name='firstName'
				value={form.firstName}
				onChange={handleChange}
				autoComplete='given-name'
			/>
			<Input
        ref={lastNameRef}
				label='Last Name'
				name='lastName'
				value={form.lastName}
				onChange={handleChange}
				autoComplete='family-name'
			/>
			<Input
        ref={emailRef}
				label='Email'
				name='email'
				type='email'
				value={form.email}
				onChange={handleChange}
				autoComplete='email'
			/>
			<Input
        ref={passwordRef}
				label='Password'
				name='password'
				type='password'
				value={form.password}
				onChange={handleChange}
				autoComplete='new-password'
			/>
			<Input
        ref={confirmPasswordRef}
				label='Re-enter Password'
				name='reenterPassword'
				type='password'
				value={form.reenterPassword}
				onChange={handleChange}
				autoComplete='new-password'
			/>
			<Select
        ref={roleRef}
				label='Select Role'
				name='role'
				value={form.role}
				onChange={handleChange}
				options={[
					{ value: 'user', label: 'User' },
					{ value: 'provider', label: 'Provider' },
				]}
			/>
      <br></br>
			<button type='submit'className="block w-full focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Sign Up</button>
			<button type='button' className="inline-flex items-center justify-center w-full border border-gray-300 focus:outline-none hover:bg-gray-300 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2" 
        onClick={onGoogleSignup}
      >
				Sign up with Google
        <svg className="w-4 h-4 ms-2" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 18 19">
          <path fillRule="evenodd" d="M8.842 18.083a8.8 8.8 0 0 1-8.65-8.948 8.841 8.841 0 0 1 8.8-8.652h.153a8.464 8.464 0 0 1 5.7 2.257l-2.193 2.038A5.27 5.27 0 0 0 9.09 3.4a5.882 5.882 0 0 0-.2 11.76h.124a5.091 5.091 0 0 0 5.248-4.057L14.3 11H9V8h8.34c.066.543.095 1.09.088 1.636-.086 5.053-3.463 8.449-8.4 8.449l-.186-.002Z" clipRule="evenodd"/>
        </svg>
			</button>
		</form>
	);
};

export default SignupForm;
