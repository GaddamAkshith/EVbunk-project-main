import xss from 'xss';

const sanitize = (value) => {
	if (typeof value === 'string') {
		return xss(value);
	} else if (Array.isArray(value)) {
		return value.map(sanitize);
	} else if (typeof value === 'object' && value !== null) {
		return Object.fromEntries(
			Object.entries(value).map(([key, val]) => [key, sanitize(val)])
		);
	}
	return value;
};

const xssMiddleware = (req, res, next) => {
	if (req.body) {
		req.body = sanitize(req.body);
	}
	if (req.query) {
		req.query = sanitize(req.query);
	}
	if (req.params) {
		req.params = sanitize(req.params);
	}
	next();
};

export default xssMiddleware;
