import { useState, useRef } from "react";
import { validationMethods } from "../../helpers/validations";
import Input from "../common/Input";

const ResetPasswordForm = ({ onSuccess }) => {
	const [email, setEmail] = useState('');
	const [error, setError] = useState('');

  const emailRef = useRef(null);

  const handleSubmit = async (event) => {
		event.preventDefault();

		try {
			validationMethods.isValidEmail(email);
    }
    catch(e) {
      emailRef.current?.focus();
			setError(e.message);
      return;
    }

    onSuccess(email);
    setError('');
  }

  return (
		<form onSubmit={handleSubmit}>
      <p className={`${!error && 'invisible'} bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}>{error ? error : 'No Error'}</p>
			<Input
        ref={emailRef}
				label='Email'
				name='email'
				type='email'
				value={email}
				onChange={(event) => setEmail(event.target.value)}
				autoComplete='email'
			/>
      <br></br>

			<button type='submit'className="block w-full focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Reset Password</button>
    </form>
  )
}

export default ResetPasswordForm;