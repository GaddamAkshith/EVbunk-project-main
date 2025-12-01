import axios from '../api/axiosInstance';

export const loginUser = async ({ email, idToken }) => {
	const response = await axios.post('/auth/login', { email, idToken });
	return response.data.user;
};

export const signupUser = async (user) => {
	const response = await axios.post('/auth/signup', user);
	return response.data;
};

export const logoutUser = async () => {
	await axios.post('/auth/logout');
};

export const completeUser = async (user) => {
	const res = await axios.post("/auth/complete", user);
	return res.data.user;
};