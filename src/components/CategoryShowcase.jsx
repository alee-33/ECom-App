import { useDispatch } from 'react-redux';
import allCategoryImage from '../assets/allCategoryImage.jpeg';
import { setCategory } from '../store/actions';

function CategoryCard({ category, active, onClick }) {
  const imageUrl = category.id === '' ? allCategoryImage : category.image_url;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`overflow-hidden rounded-lg border-2 text-left transition ${
        active ? 'border-teal-700 ring-2 ring-teal-200' : 'border-slate-200 hover:border-teal-500'
      }`}
    >
      <div className="aspect-[4/3] bg-slate-100">
        {imageUrl ? (
          <img src={imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-slate-200" aria-label="No category image" />
        )}
      </div>
      <span className="block px-3 py-2 text-sm font-medium">{category.name}</span>
    </button>
  );
}

export default function CategoryShowcase({ categories = [], categoryId }) {
  const dispatch = useDispatch();

  return (
    <section>
      <div className="mb-4">
        <p className="mb-1 text-sm font-medium text-teal-700">Find what you're looking for</p>
        <h2 className="text-2xl font-semibold">Shop by Category</h2>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        <CategoryCard
          category={{ id: '', name: 'All', image_url: null }}
          active={!categoryId}
          onClick={() => dispatch(setCategory(''))}
        />
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            active={categoryId === category.id}
            onClick={() => dispatch(setCategory(category.id))}
          />
        ))}
      </div>
    </section>
  );
}
