const authenticate = (req, res, next) => {
	if (!req.session?.user) {
		return res
			.status(401)
			.json({ message: 'Unauthorized - No active session' });
	}

	req.user = req.session.user;

	next();
};

export default authenticate;
