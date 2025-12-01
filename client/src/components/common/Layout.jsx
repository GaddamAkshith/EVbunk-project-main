import { useContext } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FaGithub } from 'react-icons/fa';
import Navbar from './NavBar';
import { AuthContext } from '../../contexts/AuthContext';

const Layout = () => {
	const location = useLocation();
	const { firebaseUser, mongoUser, loading } = useContext(AuthContext);
	const isUserMapPage =
		location.pathname === '/' && mongoUser?.role === 'user';

	const renderFooter = !isUserMapPage;
	const containerClass = `flex flex-col ${
		renderFooter ? 'min-h-[120vh]' : 'min-h-screen'
	}`;

	return (
		<div className={containerClass}>
			<header className='h-[10vh]'>
				<Navbar />
			</header>
			<main className='flex flex-col flex-1'>
				<Outlet />
			</main>
			{renderFooter && (
				<footer className='text-white px-6 py-3 text-sm bg-green-800'>
					<div className='flex flex-col items-center sm:flex-row sm:justify-between'>
						<p className='italic text-center sm:text-left'>
							Empowering EV journeys — connecting vehicles to
							charging seamlessly!
						</p>
						<div className='flex items-center gap-3 mt-2 sm:mt-0'>
							<p className='text-xs sm:text-sm'>
								© {new Date().getFullYear()} GADDAM AKSHITH. All rights
								reserved.
							</p>
							<a
								href='/'
								target='_blank'
								rel='noopener noreferrer'
								aria-label='GitHub Repository'
								className='hover:text-gray-300'
							>
								<FaGithub className='w-5 h-5' />
							</a>
						</div>
					</div>
				</footer>
			)}
		</div>
	);
};

export default Layout;
