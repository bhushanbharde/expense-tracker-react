import { SlidersHorizontal } from 'lucide-react';

function PageHeader({ title, subtitle }) {
  return (
    <header className="page-header">
      <div>
        <h1 className="heading-large">{title}</h1>

        {subtitle && (
          <p className="text-body page-subtitle">
            {subtitle}
          </p>
        )}
      </div>

      {/* <button
        type="button"
        className="header-icon-button"
        aria-label="Filters"
      >
        <SlidersHorizontal size={20} />
      </button> */}
    </header>
  );
}

export default PageHeader;
