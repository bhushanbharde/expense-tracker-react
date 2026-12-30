export default function InsightsPeriodFilter({ period, onChange }) {
    return (
        <div className="insights-period-filter">
            {['week', 'month', 'year'].map(item => (
                <button
                    key={item}
                    type="button"
                    className={period === item ? 'active' : ''}
                    onClick={() => onChange(item)}
                >
                    {item.charAt(0).toUpperCase() + item.slice(1)}
                </button>
            ))}
        </div>
    );
}
