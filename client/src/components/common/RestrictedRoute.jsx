import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';

const RestrictedRoute = ({ children }) => {
	const { firebaseUser, loading } = useContext(AuthContext);

	if (loading) return <div>Loading...</div>;

	if (!firebaseUser) {
		return <Navigate to='/login' replace />;
	}

	return children;
};

export default RestrictedRoute;
