import React, { useEffect, useState } from "react";
import { NavLink, Link, useParams } from "react-router-dom";
import {
  CircleUser,
  Menu,
  Package2,
  Search,
  Globe,
  LogOut,
  User,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import logo from "/icons/logo.png";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

const getRouterList = (t) => [
  {
    text: t("home"),
    link: "/",
  },
  {
    text: t("explorePlants"),
    link: "/explore-plants",
  },
  {
    text: t("aiPlantsIdentification"),
    link: "/identify",
  },
  {
    text: t("sage"),
    link: "/sage",
  },
];

export default function Navbar() {
  const { t, language, toggleLanguage } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const routerList = getRouterList(t);

  const [pageData, setPageData] = useState({
    isPlantDataPage: false,
    link: "/auth",
  });
  const url = useParams();
  console.warn(url);
  const [navListArr, setNavList] = useState([]);
  useEffect(() => {
    if (url.hasOwnProperty("plantsID")) {
      setNavList(routerList.filter((list) => list.link === "/"));
      setPageData({
        isPlantDataPage: true,
        link: "/explore-plants",
        plantData: {
          commonName: ["Chamomile", "German Chamomile"],
        },
      });
    } else {
      setNavList(routerList);
      setPageData({ isPlantDataPage: false, link: "/auth" });
    }
  }, [url, language]);

  return (
    <header className="w-full sticky top-0 flex h-16 items-center gap-4 px-4 md:px-6 bg-transparent bg-clip-padding pt-5">
      {/* <header className="w-full sticky top-0 flex h-16 items-center gap-4 px-4 md:px-6 bg-gray-300 bg-clip-padding backdrop-filter backdrop-blur-sm bg-opacity-5 shadow-md"> */}
      <div className="w-[450px] h-full flex items-center">
        <Link to="/">
          <img src={logo} className="ml-20 pl-8" width={80} alt="logoo" />
        </Link>
        {/* <p className="text-white font-medium">{pageData.isPlantDataPage ? pageData.plantData.scientificName : ""}</p> */}
      </div>
      <nav className="w-full hidden flex-col justify-end gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
        {navListArr.map((list, index) => {
          return <LinkUI key={index} text={list.text} link={list.link} />;
        })}
        {/* Language Switcher */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleLanguage}
          className="text-primary-foreground hover:text-primary flex items-center gap-1"
        >
          <Globe className="h-4 w-4" />
          <span>{language === "en" ? "हिंदी" : "EN"}</span>
        </Button>

        {/* Auth Controls */}
        {isAuthenticated ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:text-primary flex items-center gap-1"
              >
                <div className="w-7 h-7 rounded-full bg-lime-400/20 flex items-center justify-center">
                  <span className="text-xs font-bold text-lime-400">
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48 bg-gray-900 border-white/10"
            >
              <DropdownMenuLabel className="text-gray-300 text-xs">
                {user?.name}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem asChild>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 text-gray-300 cursor-pointer"
                >
                  <User className="h-4 w-4" /> {t("profile")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  to="/my-learning"
                  className="flex items-center gap-2 text-gray-300 cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" /> {t("myLearning")}
                </Link>
              </DropdownMenuItem>
              {user?.role === "admin" && (
                <DropdownMenuItem asChild>
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 text-gray-300 cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4" /> {t("adminPanel")}
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem
                onClick={logout}
                className="flex items-center gap-2 text-red-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link to="/login">
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground hover:text-primary flex items-center gap-1"
            >
              <CircleUser className="h-4 w-4" />
              <span>{t("login")}</span>
            </Button>
          </Link>
        )}
      </nav>
      <Sheet className="bg-transparent">
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 md:hidden glassmorphism"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="bg-transparent glassmorphism">
          <nav className="grid gap-6 text-lg font-medium">
            {navListArr.map((list, index) => {
              return <LinkUI key={index} text={list.text} link={list.link} />;
            })}
            {/* Language Switcher for mobile */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="text-primary-foreground hover:text-primary flex items-center gap-1 justify-start"
            >
              <Globe className="h-4 w-4" />
              <span>{language === "en" ? "हिंदी" : "English"}</span>
            </Button>
            {/* Auth for mobile */}
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="text-primary-foreground hover:text-primary flex items-center gap-2 text-base"
                >
                  <User className="h-4 w-4" /> {t("profile")}
                </Link>
                <Link
                  to="/my-learning"
                  className="text-primary-foreground hover:text-primary flex items-center gap-2 text-base"
                >
                  <BookOpen className="h-4 w-4" /> {t("myLearning")}
                </Link>
                {user?.role === "admin" && (
                  <Link
                    to="/admin"
                    className="text-primary-foreground hover:text-primary flex items-center gap-2 text-base"
                  >
                    <ShieldCheck className="h-4 w-4" /> {t("adminPanel")}
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="text-red-400 hover:text-red-300 flex items-center gap-2 text-base"
                >
                  <LogOut className="h-4 w-4" /> {t("logout")}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="text-primary-foreground hover:text-primary flex items-center gap-2 text-base"
              >
                <CircleUser className="h-4 w-4" /> {t("login")}
              </Link>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}

export const LinkUI = ({ text, link }) => {
  return (
    <NavLink
      to={link}
      className={({ isActive }) =>
        `${
          isActive ? "text-primary" : "text-primary-foreground"
        } transition-colors text-base hover:text-foreground`
      }
      end
    >
      <span>{text}</span>
    </NavLink>
  );
};
