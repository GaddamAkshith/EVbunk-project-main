import { useState, useRef } from "react";
import { validationMethods } from "../../helpers/validations";
import Input from "../common/Input";
import StarRating from "../common/StarRating";

const AddReviewForm = ({ onSuccess }) => {
	const [rating, setRating] = useState(0);
	const [comment, setComment] = useState('');
	const [error, setError] = useState('');

  const commentRef = useRef(null);

  const handleSubmit = async (event) => {
		event.preventDefault();

    if (rating === 0) {
			setError("Must enter a rating!");
      return;
    }

    onSuccess({rating, comment});
    setError('');
  }

  return (
		<form onSubmit={handleSubmit}>
      <p className={`${!error && 'invisible'} bg-red-200 rounded-xs p-2 text-red-700 font-semibold `}>{error ? error : 'No Error'}</p>

      <StarRating
        label="Rating"
        name="rating"
        value={rating}
        onChange={(event) => setRating(event.target.value)}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Comment
        </label>
        <textarea
          ref={commentRef}
          name="comment"
          rows="4"
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="Enter comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>

      <br></br>

			<button 
        type='submit'
        className="block w-full focus:outline-none text-white bg-green-800 hover:bg-green-900 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-5 py-2.5 me-2 mb-2"
      >Submit</button>
    </form>
  )
}

export default AddReviewForm;
