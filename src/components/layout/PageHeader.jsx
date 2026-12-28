
function PageHeader({ title, subtitle, theme, page }) {
  const hasScenicHeader = ['anime', 'ghibli', 'onepiece'].includes(theme);

  return (
    <header
      className={`page-header ${hasScenicHeader
          ? `page-header--${theme} page-header--${page}`
          : ''
        }`}
    >
      <div className="page-header-content">
        <h1 className="heading-large">{title}</h1>

        {subtitle && (
          <p className="text-body page-subtitle">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}

export default PageHeader;