import React from 'react';

const Input = ({
	label,
	type = 'text',
	value,
	onChange,
	name,
	error,
	...props
}) => {
	return (
		<div>
			<label>{label}</label>
			<input
				type={type}
				name={name}
				value={value}
				onChange={onChange}
        className='block w-full rounded-xs p-2 mb-2 border border-gray-300 focus:ring-blue-500'
				{...props}
			/>
			{error && <p>{error}</p>}
		</div>
	);
};

export default Input;
