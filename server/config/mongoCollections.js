import { dbConnection } from './mongoConnection.js';
import { MONGO_COLLECTIONS } from '../helpers/constants.js';

const getCollectionFn = (collection) => {
	let _col = undefined;

	return async () => {
		if (!_col) {
			const db = await dbConnection();
			_col = await db.collection(collection);
		}

		return _col;
	};
};

const users = getCollectionFn(MONGO_COLLECTIONS.USERS);

export { users };
