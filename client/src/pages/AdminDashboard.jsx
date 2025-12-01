import React, { useContext, useEffect, useState } from 'react';
import {
	firebaseDataFunctions,
	adminDataFunctions,
	bookingDataFunctions,
} from '../data';
import ProviderStationBookingCalendar from '../components/StationDetails/ProviderStationBookingCalendar.jsx';
import { PROFILE_STATUS } from '../helpers/constants';
import { AuthContext } from '../contexts/AuthContext.jsx';
import AdminEarningsSummary from '../components/Dashboard/AdminEarningsSummary.jsx';
import Pagination from '../components/common/Pagination.jsx';

const AdminDashboard = () => {
	const [providers, setProviders] = useState([]);
	const [bookings, setBookings] = useState(null); //Visualize every single booking
	const [loading, setLoading] = useState(true);
	const { idToken } = useContext(AuthContext);
	const [currentPage, setCurrentPage] = useState(1);
	const pageLimit = 10;
	const [stationNames, setStationNames] = useState([]);
	const [paymentStatuses, setPaymentStatuses] = useState([]);
	const [selectedStationName, setSelectedStationName] = useState('');
	const [selectedPaymentStatus, setSelectedPaymentStatus] = useState('');

	useEffect(() => {
		const fetchProviders = async () => {
			try {
				let idToken = await firebaseDataFunctions.getFirebaseIdToken();
				const data = await adminDataFunctions.getAllProviders(idToken);
				const books = await bookingDataFunctions.getAllBookings(
					idToken
				);

				setProviders(data);
				setBookings(books.data);
				const names = [
					...new Set(books?.data?.map((b) => b.station.name)),
				];
				setStationNames(names);
				const statuses = [
					...new Set(books?.data?.map((b) => b.paymentStatus)),
				];
				setPaymentStatuses(statuses);
			} catch (error) {
				console.log('Fetch providers error: ', error);
			} finally {
				setLoading(false);
			}
		};

		fetchProviders();
	}, []);

	const handleProvideStatusUpdate = async (firebaseUID, status) => {
		try {
			let idToken = await firebaseDataFunctions.getFirebaseIdToken();

			const updatedUser = await adminDataFunctions.updateProviderStatus(
				firebaseUID,
				status,
				idToken
			);
			console.log(updatedUser);
			setProviders((prev) =>
				prev.map((user) =>
					user.firebaseUID === firebaseUID
						? {
								...user,
								profileStatus: updatedUser.profileStatus,
						  }
						: user
				)
			);
		} catch (error) {
			console.log('Provider status update error: ', error);
			alert(`Failed to ${status} provider.`);
		}
	};

	if (loading) return <p>Loading...</p>;

	const totalPages = Math.ceil(providers.length / pageLimit);
	let filteredBookings = bookings;
	if (bookings) {
		filteredBookings = bookings.filter((b) => {
			const stationMatch = selectedStationName
				? b.station.name === selectedStationName
				: true;
			const paymentMatch = selectedPaymentStatus
				? b.paymentStatus === selectedPaymentStatus
				: true;
			return stationMatch && paymentMatch;
		});
	}

	return (
		<div className='flex-1 px-40'>
			<h2 className='text-3xl font-semibold mb-3'>Admin Dashboard</h2>
			<hr className='border border-gray-300 mb-3' />
			<p>
				Welcome, Admin. You can manage users, authorize providers, and
				monitor the platform.
			</p>
			<br></br>

			<div className='mb-6'>
				<AdminEarningsSummary />
			</div>

			{providers?.length === 0 ? (
				<p>No pending providers found.</p>
			) : (
				<>
					<table className='w-full text-md text-left rtl:text-right text-white'>
						<thead className='uppercase bg-green-800'>
							<tr>
								<th className='px-6 py-3'>Name</th>
								<th className='px-6 py-3'>Email</th>
								<th className='px-6 py-3'>Status</th>
								<th className='px-6 py-3'>Actions</th>
							</tr>
						</thead>
						<tbody>
							{providers
								.slice(
									(currentPage - 1) * pageLimit,
									currentPage * pageLimit
								)
								.map((user) => (
									<tr
										className='bg-neutral-400 border-b border-white hover:bg-neutral-500'
										key={user.firebaseUID}
									>
										<td className='px-6 py-4px-6 py-4'>
											{user.firstName} {user.lastName}
										</td>
										<td className='px-6 py-4'>
											{user.email}
										</td>
										<td className='px-6 py-4'>
											{user.profileStatus}
										</td>
										<td className='px-6 py-4'>
											<button
												className='focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 text-xs font-medium rounded-lg text-sm p-2 m-1 cursor-pointer'
												onClick={() =>
													handleProvideStatusUpdate(
														user.firebaseUID,
														PROFILE_STATUS.APPROVED
													)
												}
											>
												Approve
											</button>
											<button
												className='focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 text-xs font-medium rounded-lg text-sm p-2 m-1 cursor-pointer'
												onClick={() =>
													handleProvideStatusUpdate(
														user.firebaseUID,
														PROFILE_STATUS.REJECTED
													)
												}
											>
												Reject
											</button>
										</td>
									</tr>
								))}
						</tbody>
					</table>
					{totalPages > 1 && (
						<div className='mt-4'>
							<Pagination
								page={currentPage}
								totalPages={totalPages}
								onPageChange={setCurrentPage}
							/>
						</div>
					)}
				</>
			)}

			<hr className='border border-gray-300 mt-3 mb-3' />
			<div className='mb-3'>
				{bookings && (
					<>
						<div className='flex items-center gap-4 mb-4'>
							<div>
								<label
									htmlFor='station-filter'
									className='mr-1 font-semibold'
								>
									Station:
								</label>
								<select
									id='station-filter'
									value={selectedStationName}
									onChange={(e) =>
										setSelectedStationName(e.target.value)
									}
									className='border p-1 rounded'
								>
									<option value=''>All</option>
									{stationNames.map((name) => (
										<option key={name} value={name}>
											{name}
										</option>
									))}
								</select>
							</div>
							<div>
								<label
									htmlFor='payment-filter'
									className='mr-1 font-semibold'
								>
									Payment:
								</label>
								<select
									id='payment-filter'
									value={selectedPaymentStatus}
									onChange={(e) =>
										setSelectedPaymentStatus(e.target.value)
									}
									className='border p-1 rounded'
								>
									<option value=''>All</option>
									{paymentStatuses.map((status) => (
										<option key={status} value={status}>
											{status.charAt(0).toUpperCase() +
												status.slice(1)}
										</option>
									))}
								</select>
							</div>
							<button
								className='text-sm text-blue-700 underline ml-4'
								onClick={() => {
									setSelectedStationName('');
									setSelectedPaymentStatus('');
								}}
							>
								Clear Filters
							</button>
						</div>

						<ProviderStationBookingCalendar
							key={`${selectedStationName}-${selectedPaymentStatus}`}
							bookings={filteredBookings}
						/>
					</>
				)}
			</div>
		</div>
	);
};

export default AdminDashboard;