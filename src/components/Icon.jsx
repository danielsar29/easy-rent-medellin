const icons = {
  arrowLeft: (
    <path
      d="M14.75 5.75L8.5 12l6.25 6.25M9.4 12h9.1"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  card: (
    <rect
      x="4"
      y="6"
      width="16"
      height="12"
      rx="2.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  ),
  calculator: (
    <>
      <rect
        x="6"
        y="3.8"
        width="12"
        height="16.4"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8.8 7.2h6.4M9 11h.2M12 11h.2M15 11h.2M9 14h.2M12 14h.2M15 14h.2M9 17h.2M12 17h3.2"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </>
  ),
  check: (
    <path
      d="M6 12.2l3.2 3.2L18 8.6"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  ),
  clock: (
    <>
      <circle
        cx="12"
        cy="12"
        r="8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M12 8v4.5l2.75 1.75"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </>
  ),
  engine: (
    <path
      d="M4 13V9.75h2.75l1.5-2h3.75L13.5 9h2.25l1.75 2.5V15a2 2 0 0 1-2 2h-8a3.5 3.5 0 0 1-3.5-3.5V13Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  fuel: (
    <path
      d="M7 18V6.75A1.75 1.75 0 0 1 8.75 5h4.5A1.75 1.75 0 0 1 15 6.75V18M7 10.5h8M15 8.25h1.8l1.2 1.8V16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  gear: (
    <path
      d="M12 5v14M12 12a3.5 3.5 0 0 0 3.5 3.5h2M12 12a3.5 3.5 0 0 1 3.5-3.5h2M12 12a3.5 3.5 0 0 1-3.5 3.5h-2M12 12A3.5 3.5 0 0 0 8.5 8.5h-2"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  id: (
    <>
      <rect
        x="4"
        y="6"
        width="16"
        height="12"
        rx="2.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="9" cy="12" r="1.5" fill="currentColor" />
      <path
        d="M7.2 15a3 3 0 0 1 3.6 0M13.5 10.25h3M13.5 13h3"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </>
  ),
  license: (
    <>
      <path
        d="M8 4.75h6l3 3V18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M10 13.25l1.4 1.4 3.6-3.9"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </>
  ),
  map: (
    <>
      <path
        d="M12 20s6-4.9 6-10a6 6 0 1 0-12 0c0 5.1 6 10 6 10Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="10" r="2.2" fill="currentColor" />
    </>
  ),
  plane: (
    <path
      d="M10 13.25 4.5 12l-.75-1 4.25-1.5 4-5a1.6 1.6 0 0 1 2.8 1.3l-1.25 4 3.7 1.1a1.3 1.3 0 0 1 0 2.5l-3.7 1.1 1.25 4a1.6 1.6 0 0 1-2.8 1.3l-4-5-4.25-1.5.75-1 5.5-1.25Z"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  ),
  seats: (
    <path
      d="M8 12V9.5A2.5 2.5 0 0 1 10.5 7h1A2.5 2.5 0 0 1 14 9.5V12m-8 0h12a2 2 0 0 1 2 2v2.5M6 12v4.5M18 12v4.5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  ),
  shield: (
    <path
      d="M12 4.5 18 7v4.5c0 4-2.7 6.95-6 8-3.3-1.05-6-4-6-8V7l6-2.5Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    />
  ),
  verifiedCheck: (
    <>
      <circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.16" />
      <path
        d="M9.1 12.4l1.9 1.9 4-4.4"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </>
  ),
  whatsapp: (
    <path
      d="M19 11.8A7 7 0 0 1 8.4 17.9L5 19l1.15-3.25A7 7 0 1 1 19 11.8Zm-4 2.1c-.22-.12-1.3-.64-1.5-.72-.2-.08-.35-.12-.5.12-.14.23-.57.72-.7.86-.13.15-.26.16-.48.05a5.7 5.7 0 0 1-1.68-1.04 6.3 6.3 0 0 1-1.16-1.45c-.12-.21-.01-.33.09-.44.1-.1.22-.26.33-.39.11-.13.15-.23.22-.38.07-.15.04-.28-.02-.39-.05-.12-.5-1.2-.68-1.65-.18-.42-.36-.36-.5-.37H7.9c-.16 0-.39.06-.6.28a2.4 2.4 0 0 0-.74 1.8c0 1.06.77 2.08.88 2.22.11.14 1.51 2.37 3.75 3.23 2.24.86 2.24.57 2.64.54.4-.03 1.3-.53 1.48-1.04.19-.51.19-.95.13-1.04-.05-.09-.2-.15-.42-.27Z"
      fill="currentColor"
    />
  ),
}

export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {icons[name]}
    </svg>
  )
}
