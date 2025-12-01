import { validationMethods } from '../helpers/validations.js';

const roleCheck = (allowedRoles = []) => {
	return (req, res, next) => {
		const user = req.user;
		console.log("roleCheck middleware: user role =", user?.role, ", allowedRoles =", allowedRoles);
		if (!user?.role) {
			console.log("roleCheck middleware: Access denied, no role assigned.");
			return res
				.status(403)
				.json({ message: 'Access denied. No role assigned.' });
		}
		try {
			validationMethods.isValidRole(user.role);
		} catch (error) {
			console.log("roleCheck middleware: Invalid role:", error.message);
			return res.status(403).json({ message: error.message });
		}

		if (!allowedRoles.includes(user.role)) {
			console.log("roleCheck middleware: Access denied, insufficient permissions for role:", user.role);
			return res
				.status(403)
				.json({ message: 'Access denied. Insufficient permissions.' });
		}

		console.log("roleCheck middleware: Role check passed");
		next();
	};
};

export default roleCheck;
