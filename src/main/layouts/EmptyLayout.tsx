import { ReactNode } from "react";

type layoutProps = {
	children: ReactNode;
};

export const EmptyLayout = ({ children }: layoutProps) => {
	return <div >{children}</div>;
};
