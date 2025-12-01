import { useState } from "react";
import ResetPasswordForm from "../components/forms/ResetPasswordForm"; 
import { firebaseDataFunctions } from "../data";


const ForgotPassword = () => {
  const [resetEmail, setResetEmail] = useState('');
  
  const handleSendResetEmail = async (email) => {
    setResetEmail(email);
    await firebaseDataFunctions.resetPassword(email);
  }

  return (
		<div className='self-center p-5 my-5 shadow-xl rounded-xs w-md'>
			<h2 className='text-lg font-semibold mb-3'>Forgot Password</h2>
      <hr className='border border-gray-300 mb-1'/>
      {resetEmail ? <p>Password reset email sent to {resetEmail}</p> : <ResetPasswordForm onSuccess={handleSendResetEmail} />}
    </div>
  )
}

export default ForgotPassword;