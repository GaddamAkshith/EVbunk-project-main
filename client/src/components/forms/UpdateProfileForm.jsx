import {useRef, useState} from 'react';
import Input from '../common/Input';
import Select from '../common/Select';
import {usersDataFunctions, firebaseDataFunctions} from '../../data';
import {validationMethods} from '../../helpers/validations.js';
import {VALID_VEHICLES} from '../../helpers/constants.js';
import * as utils from "../../helpers/utils.js";

const UpdateProfileForm = ({mongoUser, isProvider = false}) => {

  // validationMethods.isValidPassword(form.password);
  // firebaseDataFunctions.validatePass(form.password);

  //Defaults
  const [formData, setFormData] = useState({
    firstName: mongoUser.firstName,
    lastName: mongoUser.lastName,
    vehicleType: mongoUser.vehicleType,
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState(null);
  
  const firstNameRef = useRef(mongoUser.firstName);
  const lastNameRef = useRef(mongoUser.lastName);
  const vehicleTypeRef = useRef(mongoUser.vehicleType);
  const passwordRef = useRef("");
  const confirmPasswordRef = useRef("");

  const handleChange = (event) => {
		setFormData({ ...formData, [event.target.name]: event.target.value });
	};

  const handleSubmit = async (event) => {
    event.preventDefault();
    let {firstName, lastName, vehicleType, password, confirmPassword} = formData;
    let update_obj = {};

    try {
      update_obj.firstName = validationMethods.isValidName(firstName, "First Name");
      if (update_obj.firstName === mongoUser.firstName) delete update_obj.firstName; //Efficiency
    } catch (e) {
      firstNameRef.current?.focus();
      setError(e.message);
      return;
    }

    try {
      update_obj.lastName = validationMethods.isValidName(lastName, "Last Name");
      if (update_obj.lastName === mongoUser.lastName) delete update_obj.lastName;
    } catch (e) {
      lastNameRef.current?.focus();
      setError(e.message);
      return;
    }

    try {
      update_obj.vehicleType = validationMethods.isValidVehicleType(vehicleType);
      if (update_obj.vehicleType === mongoUser.vehicleType) delete update_obj.vehicleType;
    } catch (e) {
      vehicleTypeRef.current?.focus();
      setError(e.message);
      return;
    }

    try {
      if (password !== "") {
        update_obj.password = validationMethods.isValidPassword(password);
        await firebaseDataFunctions.validatePass(update_obj.password);
      }
    } catch (e) {
      passwordRef.current?.focus();
      setError(e.message);
      return;
    }

    try {
      if (password !== "" || confirmPassword !== "") {
        confirmPassword = validationMethods.isValidString(confirmPassword, "Confirm Password");
        if (update_obj.password !== confirmPassword)
          throw new Error(`Passwords do not match`);
      }
    } catch (e) {
      confirmPasswordRef.current?.focus();
      setError(e.message);
      return;
    }

    if (Object.keys(update_obj).length === 0) {
      setError("No fields updated");
      return;
    }

    try {
      if (update_obj.password)
        await firebaseDataFunctions.setNewPassword(update_obj.password);
      delete update_obj.password;

      let idToken = await firebaseDataFunctions.getFirebaseIdToken();
      await usersDataFunctions.updateUser(mongoUser.id, update_obj, idToken);
      window.location.reload();
    } catch (e) {
      console.error(e);
      setError(e.message);
      return;
    }

    setError(null); //Remove error before completion
  };

  return (
    <form onSubmit={handleSubmit}>
      <p className="bg-red-200 rounded-xs p-2 text-red-700 font-semibold" hidden={error === null}>{error ? error : "You shouldn't be seeing this."}</p>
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
      {!isProvider &&
        <Select
          ref={vehicleTypeRef}
          label="Default Vehicle"
          name="vehicleType"
          value={formData.vehicleType}
          onChange={handleChange}
          options={VALID_VEHICLES.map((v) => {return {value: v, label: utils.toTitleCase(v)}})}
        />
      }

      <h2 className="font-semibold mb-1">Update Password</h2>
      <Input
        ref={passwordRef}
        type="password"
        label="New Password"
        name="password"
        value={formData.password}
        onChange={handleChange}
      />
      <Input
        ref={confirmPasswordRef}
        type="password"
        label="Confirm Password"
        name="confirmPassword"
        value={formData.confirmPassword}
        onChange={handleChange}
      />

      <button type='submit' className="block w-full focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2">Submit</button>
    </form>
  );
};

export default UpdateProfileForm;