import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/common/NavBar';
import AdminDashboard from './AdminDashboard';
import ProviderDashboard from './ProviderDashboard';
import UserDashboard from './UserDashboard';
import NotFound from './NotFound';
import { ROLES } from '../helpers/constants';

const Home = () => {
	const { mongoUser, loading } = useAuth();

	if (loading || !mongoUser) return <div>Loading...</div>;

	let DashboardComponent;

	switch (mongoUser.role) {
		case ROLES.ADMIN:
			DashboardComponent = <AdminDashboard />;
			break;
		case ROLES.PROVIDER:
			DashboardComponent = <ProviderDashboard />;
			break;
		case ROLES.USER:
			DashboardComponent = <UserDashboard />;
			break;
		default:
			return <NotFound />;
	}

	return (
		<>
			{DashboardComponent}
		</>
	);
};

export default Home;
