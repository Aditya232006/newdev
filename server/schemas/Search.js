import mongoose from 'mongoose';

const SearchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    term: { type: String, required: true, index: true },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

const Search = mongoose.models.Search || mongoose.model('Search', SearchSchema);
export default Search;


