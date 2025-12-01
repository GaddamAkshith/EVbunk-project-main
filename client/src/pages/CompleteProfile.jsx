import React from 'react';
import {useNavigate, useLocation} from 'react-router-dom';
import {useAuth} from '../contexts/AuthContext';
import {authDataFunctions} from '../data/index.js';
import CompleteProfileForm from "../components/forms/CompleteProfileForm.jsx";
import {PROFILE_STATUS} from '../helpers/constants.js';

const CompleteProfile = () => {
	const location = useLocation();
	const email = location?.state?.email;

	const navigate = useNavigate();
	const {setMongoUser} = useAuth();

	const handleCompleteSuccess = async (idToken) => {
		const user = await authDataFunctions.loginUser({email, idToken});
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

	if (!email) {
    return (
      <div className="m-3">
        You are not authorized to view this page.
      </div>
    );
  }

	return (
		<div className='self-center p-5 shadow-xl rounded-xs w-md'>
			<h2 className='text-lg font-semibold mb-3'>Complete Your Information</h2>
			<hr className='border border-gray-300 mb-1'/>
			<CompleteProfileForm
				onSuccess={handleCompleteSuccess}
				email={email}
			/>
		</div>
	);
};

export default CompleteProfile;
