import React from 'react';

const Select = ({ label, name, value, onChange, options, ...props }) => {
	return (
		<div className='form-group'>
			{label && <label htmlFor={name}>{label}</label>}
			<select
				id={name}
				name={name}
				value={value}
				onChange={onChange}
				{...props}
        className='block w-full border border-gray-300 p-2 mb-2'
			>
				{options.map((option) => (
					<option key={option.value} value={option.value}>
						{option.label}
					</option>
				))}
			</select>
		</div>
	);
};

export default Select;
