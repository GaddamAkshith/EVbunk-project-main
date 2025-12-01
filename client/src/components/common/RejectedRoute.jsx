import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';

const RejectedRoute = ({ children }) => {
	const { firebaseUser, mongoUser, loading } = useContext(AuthContext);
	const location = useLocation();

	if (loading) return <div>Loading...</div>;
	if (!firebaseUser) return <Navigate to='/login' replace />;
	if (mongoUser?.profileStatus === 'rejected') {
		if (location.pathname !== '/account-rejected') {
			return <Navigate to='/account-rejected' replace />;
		}
		return children;
	}
	return <Navigate to='/' replace />;
};

export default RejectedRoute;
