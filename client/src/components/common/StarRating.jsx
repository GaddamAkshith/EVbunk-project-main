const StarRating = ({ label, value, onChange, name, ...props }) => {
  return (
    <div>
      <label>{label}</label>
      <div className="flex flex-row-reverse gap-3 text-3xl items-center mb-2 justify-end">
        <input
          type="radio"
          name={name}
          value={5}
          id="star-5"
          className="hidden peer"
          onChange={onChange}
        />
        <label
          htmlFor="star-5"
          className="cursor-pointer text-gray-300 peer-checked:text-yellow-400 peer-hover:text-yellow-400 hover:text-yellow-400 transition-colors duration-150"
        >
          ★
        </label>
        <input
          type="radio"
          name={name}
          value={4}
          id="star-4"
          className="hidden peer"
          onChange={onChange}
        />
        <label
          htmlFor="star-4"
          className="cursor-pointer text-gray-300 peer-checked:text-yellow-400 peer-hover:text-yellow-400 hover:text-yellow-400 transition-colors duration-150"
        >
          ★
        </label>
        <input
          type="radio"
          name={name}
          value={3}
          id="star-3"
          className="hidden peer"
          onChange={onChange}
        />
        <label
          htmlFor="star-3"
          className="cursor-pointer text-gray-300 peer-checked:text-yellow-400 peer-hover:text-yellow-400 hover:text-yellow-400 transition-colors duration-150"
        >
          ★
        </label>
        <input
          type="radio"
          name={name}
          value={2}
          id="star-2"
          className="hidden peer"
          onChange={onChange}
        />
        <label
          htmlFor="star-2"
          className="cursor-pointer text-gray-300 peer-checked:text-yellow-400 peer-hover:text-yellow-400 hover:text-yellow-400 transition-colors duration-150"
        >
          ★
        </label>
        <input
          type="radio"
          name={name}
          value={1}
          id="star-1"
          className="hidden peer"
          onChange={onChange}
        />
        <label
          htmlFor="star-1"
          className="cursor-pointer text-gray-300 peer-checked:text-yellow-400 peer-hover:text-yellow-400 hover:text-yellow-400 transition-colors duration-150"
        >
          ★
        </label>
      </div>
    </div>
  );
};

export default StarRating;
