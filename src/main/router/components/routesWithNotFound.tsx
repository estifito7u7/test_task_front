// import { StatsPage } from "@/core/ui/components/StatsPage";
import { Route, Routes } from "react-router-dom";
import Page404 from "./Page404";
import Page403 from "./Page403";

import { JSX } from "react";

interface Props {
  children: JSX.Element[] | JSX.Element;
}
function RoutesWithNotFound({ children }: Props) {
  return (
    <Routes>
      {children}
      <Route path="*" element={<Page404 />} />
      <Route path="/403" element={<Page403 />} />
    </Routes>
  );
}
export default RoutesWithNotFound;
