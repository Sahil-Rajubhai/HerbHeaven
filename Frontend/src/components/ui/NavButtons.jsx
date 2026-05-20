import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function NavButtons() {
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show on home page
  const isHomePage = location.pathname === "/";

  const handleBack = () => {
    navigate(-1);
  };

  const handleForward = () => {
    navigate(1);
  };

  if (isHomePage) return null;

  return (
    <div className="fixed top-6 left-6 z-50 flex gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={handleBack}
              className="glassmorphism text-white hover:text-black hover:bg-white rounded-full h-10 w-10 shadow-lg"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="rounded-full font-medium text-[12px] glassmorphism text-white shadow-xl">
            <p>Back</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              onClick={handleForward}
              className="glassmorphism text-white hover:text-black hover:bg-white rounded-full h-10 w-10 shadow-lg"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="rounded-full font-medium text-[12px] glassmorphism text-white shadow-xl">
            <p>Forward</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
