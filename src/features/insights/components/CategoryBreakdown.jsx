export default function CategoryBreakdown({ categories, formatAmount }) {
    return (
        <section className="insights-category-card">
            {categories.length > 0 ? categories.map(category => (
                <div className="insights-category-item" key={category.name}>
                    <div className="insights-category-info">
                        <div className="insights-category-name">
                            <span className="insights-category-dot" style={{ backgroundColor: category.style.color }} />
                            <span>{category.name}</span>
                        </div>
                        <div className="insights-category-amount">
                            <strong>{formatAmount(category.amount)}</strong>
                            <span>{Math.round(category.percentage)}%</span>
                        </div>
                    </div>
                    <div className="insights-progress-track">
                        <div
                            className="insights-progress-fill"
                            style={{ width: `${category.percentage}%`, backgroundColor: category.style.color }}
                        />
                    </div>
                </div>
            )) : (
                <div className="insights-empty">No category spending to display.</div>
            )}
        </section>
    );
}
