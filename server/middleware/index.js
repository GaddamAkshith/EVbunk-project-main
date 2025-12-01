import verifyUserProfileExists from "./verifyUserProfileExists.js";
import authenticateFirebase from "./authenticateFirebase.js";

const publicPrefixes = ['/auth/login', '/auth/signup', '/auth/logout', "/auth/complete"];

const applyMiddlewares = (app) => {
  app.use(async (req, res, next) => {
    const isPublic = publicPrefixes.some((prefix) =>
      req.path.startsWith(prefix)
    );

    if (isPublic) {
      return next();
    }

    // await authenticate(req, res, async (authErr) => {
    // 	if (authErr) return;
    // 	await verifyUserProfileExists(req, res, next);
    // });

    await authenticateFirebase(req, res, async (authErr) => {
      if (authErr) return;
      // ensure user profile exists in your DB
      await verifyUserProfileExists(req, res, next);
    });
  });
};

export default applyMiddlewares;
