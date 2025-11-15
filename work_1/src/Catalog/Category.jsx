import './Category.css';

function Category({ categories, selectedCategories, onCategoryChange }) {
    const toggleCategory = (categoryId) => {
        const normalizedId = Number(categoryId);
        const normalizedSelected = selectedCategories.map(id => Number(id));
        
        const newSelected = normalizedSelected.includes(normalizedId) ? normalizedSelected.filter(id => id !== normalizedId)
            : [...normalizedSelected, normalizedId];
        onCategoryChange(newSelected);
    };

    return (
        <aside className="category-filter">
            <h2>Категории</h2>
            <div className="categories-list">
                {categories.map(category => {
                    const categoryId = Number(category.id_category);
                    const normalizedSelected = selectedCategories.map(id => Number(id));
                    const isChecked = normalizedSelected.includes(categoryId);
                    
                    return (
                        <label key={categoryId} className="category-item">
                            <input type="checkbox" checked={isChecked} onChange={() => toggleCategory(categoryId)}/>
                            <span>{category.category_name}</span>
                        </label>
                    );
                })}
            </div>
        </aside>
    );
}

export default Category;

