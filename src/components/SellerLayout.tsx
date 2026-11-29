import { Outlet } from "react-router-dom";
import SellerSidebar from "./SellerSidebar";
import { useIsMobile } from "@/hooks/use-mobile";

const SellerLayout = () => {
  const isMobile = useIsMobile();

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans text-foreground">
      {!isMobile && <SellerSidebar />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
};

export default SellerLayout;
