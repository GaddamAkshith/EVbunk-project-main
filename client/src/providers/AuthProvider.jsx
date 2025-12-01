import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import { authDataFunctions, firebaseDataFunctions } from "../data";

const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [idToken, setIdToken] = useState(null);
  const [mongoUser, setMongoUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firebaseDataFunctions.onFirebaseAuthChange(
      async (user) => {
        setLoading(true);
        setFirebaseUser(user);

        if (user) {
          try {
            const idToken = await firebaseDataFunctions.getFirebaseIdToken();
            setIdToken(idToken);

						const profileData = await authDataFunctions.loginUser({
							email: user.email,
							idToken,
						});
						setMongoUser(profileData);
					} catch (error) {
						console.log('Failed to fetch user profile:', error);
						if (
							error?.response?.data?.redirectTo ===
							'complete-profile'
						) {
							navigate('/complete-profile', {
								state: {
									//uid: error.response.data.uid,
									email: error.response.data.email,
								},
							});
						}
						setMongoUser(null);
					}
				} else {
					setMongoUser(null);
				}

        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const contextValue = useMemo(
    () => ({
      firebaseUser,
      mongoUser,
      loading,
      setMongoUser,
      idToken,
    }),
    [firebaseUser, mongoUser, loading, idToken]
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export default AuthProvider;
