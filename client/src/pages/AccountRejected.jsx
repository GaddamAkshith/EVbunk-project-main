import React from 'react';
import Navbar from '../components/common/NavBar';

const AccountRejected = () => {
	return (
		<div>
			<h2>Your account request has been rejected</h2>
			<p>
				Unfortunately, your request to join the platform was not
				approved by our admin team.
			</p>
			<p>
				If you believe this was a mistake or need clarification, please
				contact support or try signing up again with the correct
				information.
			</p>
		</div>
	);
};

export default AccountRejected;
