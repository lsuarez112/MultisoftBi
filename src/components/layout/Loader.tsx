interface LoaderProps {
  title: string
}

export function Loader({ title }: LoaderProps) {
  return (
    <div
      className="loader-overlay"
      role="status"
      aria-live="polite"
      aria-label={title}
    >
      <div className="loader-content">
        <svg
          viewBox="0 0 120 60"
          xmlns="http://www.w3.org/2000/svg"
          className="loader-svg"
          aria-hidden
        >
          {/* Barras verticales */}
          <rect
            className="loader-bar loader-b1"
            x="0"
            y="0"
            width="10"
            height="50"
            rx="2"
          />
          <rect
            className="loader-bar loader-b2"
            x="18"
            y="0"
            width="10"
            height="50"
            rx="2"
          />
          <rect
            className="loader-bar loader-b3"
            x="36"
            y="0"
            width="10"
            height="50"
            rx="2"
          />
          {/* Barras horizontales */}
          <rect
            className="loader-bar loader-b4"
            x="60"
            y="0"
            width="55"
            height="10"
            rx="2"
          />
          <rect
            className="loader-bar loader-b5"
            x="60"
            y="20"
            width="55"
            height="10"
            rx="2"
          />
          <rect
            className="loader-bar loader-b6"
            x="60"
            y="40"
            width="55"
            height="10"
            rx="2"
          />
        </svg>
        <p className="loader-title">{title}</p>
      </div>
    </div>
  )
}
