// eslint-disable-next-line @typescript-eslint/no-explicit-any
/* export const isEmptyObject = (obj: any) => {
	return Object.keys(obj).length === 0 ? true : false;
}; */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const isEmptyObject = (obj: any): boolean => {
  return (
    obj &&
    typeof obj === "object" &&
    !Array.isArray(obj) &&
    Object.keys(obj).length === 0
  );
};
