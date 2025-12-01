import React, {useRef, useState} from 'react';
import Input from '../common/Input';
import Select from '../common/Select';
import {firebaseDataFunctions, authDataFunctions} from '../../data';
import {validationMethods} from '../../helpers/validations';

const DEFAULT_ROLE = "user";

const CompleteProfileForm = ({email, onSuccess}) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    role: DEFAULT_ROLE
  });
  const [error, setError] = useState(null);
  
  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const roleRef = useRef(null);

  const handleChange = (event) => {
		setFormData({ ...formData, [event.target.name]: event.target.value });
	};

  const handleSubmit = async (event) => {
    event.preventDefault();
    let {firstName, lastName, role} = formData;

    try {
      firstName = validationMethods.isValidName(firstName, "First Name");
    } catch (e) {
      firstNameRef.current?.focus();
      setError(e.message);
      return;
    }

    try {
      lastName = validationMethods.isValidName(lastName, "Last Name");
    } catch (e) {
      lastNameRef.current?.focus();
      setError(e.message);
      return;
    }

    try {
      role = validationMethods.isValidRole(role);
    } catch (e) {
      roleRef.current?.focus();
      setError(e.message);
      return;
    }

    if (role === "admin") {
      roleRef.current?.focus();
			setError('Creating an admin account is not allowed.');
      return;
    }

    try {
      let idToken = await firebaseDataFunctions.getFirebaseIdToken();
      await authDataFunctions.completeUser({
        email,
        idToken,
        firstName,
        lastName,
        role
      });

      await onSuccess(idToken);
    } catch (e) {
      setError(e.message);
      return;
    }

    setError(null); //Remove error before completion
  };

  return (
    <form onSubmit={handleSubmit}>
      <p className={`${!error && 'invisible'} bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}>{error ? error : 'No Error'}</p>
      <Input
        ref={firstNameRef}
        label="First Name"
        name="firstName"
        value={formData.firstName}
        onChange={handleChange}
        autoComplete="given-name"
      />
      <Input
        ref={lastNameRef}
        label="Last Name"
        name="lastName"
        value={formData.lastName}
        onChange={handleChange}
        autoComplete="family-name"
      />
      <Select
        ref={roleRef}
				label="Select Role"
				name="role"
				value={formData.role}
				onChange={handleChange}
				options={[
					{value: "user", label: "User"},
					{value: "provider", label: "Provider"}
				]}
			/>
      <br></br>
      <button type='submit'className="block w-full focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Submit</button>
    </form>
  );
};

export default CompleteProfileForm;