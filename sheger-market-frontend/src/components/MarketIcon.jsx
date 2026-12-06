const paths = {
  sprout:
    "M12 22V12M12 16C4 16 2 11 2 6c6 0 10 4 10 10ZM12 12C12 5 16 2 22 2c0 6-4 10-10 10Z",
  basket: "M2 10h20l-3 11H5L2 10Zm4 0 5-8m7 8-5-8M9 14v3m6-3v3",
  search: "M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  tomato:
    "M12 7c-3-3-9-1-9 5 0 5 4 9 9 9s9-4 9-9c0-6-6-8-9-5Zm0 0c-1-3 0-4 2-6m-2 6-4-2m4 2 4-2m-4 2-2 3",
  carrot:
    "M15 7c-2-2-4-1-6 2L2 22l13-7c4-3 3-6 0-8Zm1-1 1-4m1 5 4-2m-3 5 4 1M9 11l3 2m-6 3 2 1",
  wheat:
    "M4 22 19 4M8 17c-5-1-5-5-5-7 4 1 6 4 5 7Zm4-5c-5 0-5-5-5-7 4 1 6 4 5 7Zm4-5c-2-3 0-5 3-7 1 3 1 5-3 7ZM8 17c5 2 8-1 9-4-4-1-7 0-9 4Zm5-6c5 2 8-1 9-4-4-1-7 0-9 4Z",
  coffee: "M5 20C-2 13 6 3 13 2s11 6 7 13-11 10-15 5ZM5 20c0-8 12-8 13-17",
  honey: "M7 2h10v4H7zM7 6l-3 4v9q0 3 3 3h10q3 0 3-3v-9l-3-4M4 12h16M4 18h16",
};
export function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
