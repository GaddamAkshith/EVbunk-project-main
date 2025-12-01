import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
	return (
		<div className='self-center p-5 my-5 shadow-xl rounded-xs w-md text-center'>
			<h2 className='text-lg font-semibold mb-3'>404 - Not Found</h2>
			<hr className='border border-gray-300 mb-3' />
			<p>
				The page you're trying to access either doesn't exist or you
				don't have permission to view it.
			</p>
			<Link
				to='/'
				className='inline-block mt-3 focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2'
			>
				Home
			</Link>
		</div>
	);
};

export default NotFound;
