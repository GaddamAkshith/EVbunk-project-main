import React from 'react';

const ApprovalPending = () => {
	return (
		<div className='self-center p-5 my-5 shadow-xl rounded-xs w-md text-center'>
			<h2 className='text-lg font-semibold mb-3'>Your account is awaiting admin approval</h2>
      <hr className='border border-gray-300 mb-3'/>
			<p>
				Your access is currently restricted. An admin must authorize
				your account before you can use the platform. This may take up
				to 7 days. Please check back later.
      </p>
		</div>
	);
};

export default ApprovalPending;
