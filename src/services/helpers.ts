// Simulated network delay for realistic async state transitions
export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Builds a URL to a JSON file in public/data, respecting Vite's base path
export const dataUrl = (fileName: string): string =>
  `${import.meta.env.BASE_URL}data/${fileName}`;