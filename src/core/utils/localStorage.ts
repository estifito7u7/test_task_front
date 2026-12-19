export const persistLocalStorage = <T>(key: string, value: T) => {
  localStorage.setItem(key, JSON.stringify(value));
};
export const clearLocalStorage = (key: string) => {
  localStorage.removeItem(key);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const setLocalStorage = (key: string, value: any) => {
  localStorage.setItem(
    key,
    typeof value === "string" ? `${value}` : JSON.stringify(value),
  );
};
//
/* export const getLocalStorage = (key: string, parce = true) => {
	return parce ? JSON.parse(localStorage.getItem(key) || "null") : localStorage.getItem(key);
}; */

// eslint-disable-next-line @typescript-eslint/no-explicit-any

export const getLocalStorage = (key: string) => {
  return localStorage.getItem(key);
};
