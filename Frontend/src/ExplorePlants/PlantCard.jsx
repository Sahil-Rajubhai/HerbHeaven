import React, { memo } from "react";
import Placeholder from "../assets/CommingSoon.png";
import BibhitakiImg from "../assets/plantsImage/bibhitaki.png";
import Tulsi from "../assets/plantsImage/Tulsi.png";
import AloeImg from "../assets/plantsImage/aloe_vera_ai2.png";
import NeemImg from "../assets/plantsImage/neem.png";
import GarlicImg from "../assets/plantsImage/garlic.png";
import BrahmiImg from "../assets/plantsImage/brahmi.png";
import NagkesarImg from "../assets/plantsImage/nagkesar.png";
import KapurImg from "../assets/plantsImage/kapur.png";
import GingerImg from "../assets/plantsImage/ginger.png";
import AshwagandhaImg from "../assets/plantsImage/ashwagandha.png";
import BitterAloeImg from "../assets/plantsImage/bitteraloe.png";
import GotuKolaImg from "../assets/plantsImage/gotukola.png";
import WildTurmericImg from "../assets/plantsImage/wildturmeric.png";
import PeppermintImg from "../assets/plantsImage/peppermint.png";
import RosemaryImg from "../assets/plantsImage/rosemary.png";
import LavenderImg from "../assets/plantsImage/lavender.png";
import SageImg from "../assets/plantsImage/sage.png";
import ThymeImg from "../assets/plantsImage/thyme.png";
import EchinaceaImg from "../assets/plantsImage/echinacea.png";
import CalendulaImg from "../assets/plantsImage/calendula.png";
import StJohnsWortImg from "../assets/plantsImage/stjohnswort.png";
import DandelionImg from "../assets/plantsImage/dandelion.png";
import ChamomileImg from "../assets/plantsImage/chamomile.png";
import SpearmintImg from "../assets/plantsImage/spearmint.png";
import LemongrassImg from "../assets/plantsImage/lemongrass.png";
import AmlaImg from "../assets/plantsImage/amla.png";
import ShampooGingerImg from "../assets/plantsImage/shampooginger.png";
import CastorImg from "../assets/plantsImage/castorbean.png";
import MarshmallowImg from "../assets/plantsImage/marshmallow.png";
import ValerianImg from "../assets/plantsImage/valerian.png";
import LemonBalmImg from "../assets/plantsImage/lemonbalm.png";
import GinkgoImg from "../assets/plantsImage/ginkgo.png";
import ShatavariImg from "../assets/plantsImage/shatavari.png";
import GiloyImg from "../assets/plantsImage/giloy.png";
import MethiImg from "../assets/plantsImage/methi.png";
import ArjunaImg from "../assets/plantsImage/arjuna.png";
import HaritakiImg from "../assets/plantsImage/haritaki.png";
import AjwainImg from "../assets/plantsImage/ajwain.png";
import KalonjiImg from "../assets/plantsImage/kalonji.png";
import ManjisthaImg from "../assets/plantsImage/manjistha.png";
import ShankhapushpiImg from "../assets/plantsImage/shankhapushpi.png";
import PunarnavaImg from "../assets/plantsImage/punarnava.png";
import SafedMusliImg from "../assets/plantsImage/safedmusli.png";
import ChirataImg from "../assets/plantsImage/chirata.png";
import KutkiImg from "../assets/plantsImage/kutki.png";
import ChitrakImg from "../assets/plantsImage/chitrak.png";
import BhringrajImg from "../assets/plantsImage/bhringraj.png";
import MoringaImg from "../assets/plantsImage/moringa.png";
import VijaysarImg from "../assets/plantsImage/vijaysar.png";
import ArdusiImg from "../assets/plantsImage/ardusi.png";
import CinnamonImg from "../assets/plantsImage/cinnamon.png";
import BaelImg from "../assets/plantsImage/bael.png";
import KarelaImg from "../assets/plantsImage/karela.png";
import BalaImg from "../assets/plantsImage/bala.png";
import GuggulImg from "../assets/plantsImage/guggul.png";
import { Badge } from "@/components/ui/badge";
import {
  Bookmark,
  Bot,
  Leaf,
  Sparkle,
  Sparkles,
  Star,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import HoverTip from "@/Landing/HoverTip";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { BookmarkCheck } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const resolveImg = (url) =>
  typeof url === "string" && url.startsWith("/uploads/")
    ? `${API_BASE}${url}`
    : url;

function PlantCard({ plantDetails, ...props }) {
  const { language, t } = useLanguage();
  const { isAuthenticated, isBookmarked, addBookmark, removeBookmark } =
    useAuth();

  // Get the appropriate common name based on language
  const getDisplayName = () => {
    if (language === "hi" && plantDetails?.common_names_hi?.length > 0) {
      return plantDetails.common_names_hi[0];
    }
    return plantDetails?.common_names?.[0] || "";
  };

  const getLocalImageForPlant = () => {
    const names = Array.isArray(plantDetails?.common_names)
      ? plantDetails.common_names.map((n) => String(n).toLowerCase())
      : [];

    // Match by common name keywords
    if (names.some((n) => n === "bitter aloe")) return BitterAloeImg;
    if (
      names.some(
        (n) => n.includes("shampoo ginger") || n.includes("bitter ginger")
      )
    )
      return ShampooGingerImg;
    if (names.some((n) => n.includes("shankhapushpi"))) return ShankhapushpiImg;
    if (names.some((n) => n.includes("bibhitaki"))) return BibhitakiImg;
    if (names.some((n) => n.includes("aloe"))) return AloeImg;
    if (names.some((n) => n.includes("neem"))) return NeemImg;
    if (names.some((n) => n.includes("garlic"))) return GarlicImg;
    if (names.some((n) => n.includes("brahmi"))) return BrahmiImg;
    if (names.some((n) => n.includes("nagkesar"))) return NagkesarImg;
    if (names.some((n) => n.includes("kapur"))) return KapurImg;
    if (names.some((n) => n.includes("holy basil") || n.includes("tulsi")))
      return Tulsi;
    if (names.some((n) => n.includes("ginger") || n.includes("adrak")))
      return GingerImg;
    if (names.some((n) => n.includes("ashwagandha"))) return AshwagandhaImg;
    if (names.some((n) => n.includes("amla"))) return AmlaImg;
    if (names.some((n) => n.includes("gotu kola"))) return GotuKolaImg;
    if (names.some((n) => n.includes("wild turmeric"))) return WildTurmericImg;
    if (names.some((n) => n.includes("peppermint"))) return PeppermintImg;
    if (names.some((n) => n.includes("lavender"))) return LavenderImg;
    if (names.some((n) => n.includes("rosemary"))) return RosemaryImg;
    if (names.some((n) => n.includes("sage"))) return SageImg;
    if (names.some((n) => n.includes("thyme"))) return ThymeImg;
    if (names.some((n) => n.includes("echinacea"))) return EchinaceaImg;
    if (names.some((n) => n.includes("calendula"))) return CalendulaImg;
    if (
      names.some((n) => n.includes("st.john") || n.includes("st. john's wort"))
    )
      return StJohnsWortImg;
    if (names.some((n) => n.includes("dandelion"))) return DandelionImg;
    if (names.some((n) => n.includes("chamomile"))) return ChamomileImg;
    if (names.some((n) => n.includes("spearmint"))) return SpearmintImg;
    if (names.some((n) => n.includes("lemongrass"))) return LemongrassImg;
    if (names.some((n) => n.includes("castor"))) return CastorImg;
    if (names.some((n) => n.includes("marshmallow"))) return MarshmallowImg;
    if (names.some((n) => n.includes("valerian"))) return ValerianImg;
    if (names.some((n) => n.includes("lemon balm"))) return LemonBalmImg;
    if (names.some((n) => n.includes("ginkgo"))) return GinkgoImg;
    if (names.some((n) => n.includes("shatavari"))) return ShatavariImg;
    if (names.some((n) => n.includes("giloy"))) return GiloyImg;
    if (names.some((n) => n.includes("methi") || n.includes("fenugreek")))
      return MethiImg;
    if (names.some((n) => n.includes("arjuna"))) return ArjunaImg;
    if (names.some((n) => n.includes("haritaki"))) return HaritakiImg;
    if (names.some((n) => n.includes("ajwain"))) return AjwainImg;
    if (names.some((n) => n.includes("kalonji"))) return KalonjiImg;
    if (names.some((n) => n.includes("manjistha"))) return ManjisthaImg;
    if (names.some((n) => n.includes("punarnava"))) return PunarnavaImg;
    if (names.some((n) => n.includes("safed musli"))) return SafedMusliImg;
    if (names.some((n) => n.includes("chirata") || n.includes("chiretta")))
      return ChirataImg;
    if (names.some((n) => n.includes("kutki") || n.includes("katuki")))
      return KutkiImg;
    if (names.some((n) => n.includes("chitrak"))) return ChitrakImg;
    if (names.some((n) => n.includes("bhringraj"))) return BhringrajImg;
    if (names.some((n) => n.includes("moringa"))) return MoringaImg;
    if (names.some((n) => n.includes("vijaysar"))) return VijaysarImg;
    if (names.some((n) => n.includes("ardusi") || n.includes("malabar nut")))
      return ArdusiImg;
    if (names.some((n) => n.includes("cinnamon"))) return CinnamonImg;
    if (names.some((n) => n.includes("bael"))) return BaelImg;
    if (names.some((n) => n.includes("karela"))) return KarelaImg;
    if (names.some((n) => n.includes("bala"))) return BalaImg;
    if (names.some((n) => n.includes("guggul"))) return GuggulImg;
    return null;
  };

  const getDisplaySize = () => {
    if (plantDetails?.size_unit) return plantDetails.size_unit;
    const names = Array.isArray(plantDetails?.common_names)
      ? plantDetails.common_names.map((n) => String(n).toLowerCase())
      : [];
    if (names.some((n) => n.includes("holy basil") || n.includes("tulsi")))
      return "60 cm";
    if (
      names.some(
        (n) =>
          n.includes("holy basil") ||
          n.includes("tulsi") ||
          n.includes("sacred basil")
      )
    )
      return "60 cm";
    if (names.some((n) => n.includes("ginger") || n.includes("adrak")))
      return "100 cm";
    if (
      names.some(
        (n) =>
          n.includes("ashwagandha") ||
          n.includes("indian ginseng") ||
          n.includes("winter cherry")
      )
    )
      return "1.5 meters";
    if (
      names.some(
        (n) =>
          n.includes("aloe") ||
          n.includes("ghritkumari") ||
          n.includes("aloe vera")
      )
    )
      return "60-100 cm";
    if (
      names.some((n) => n.includes("amla") || n.includes("indian gooseberry"))
    )
      return "8-18 meters";
    if (
      names.some(
        (n) =>
          n.includes("gotu kola") ||
          n.includes("asiatic pennywort") ||
          n.includes("indian pennywort")
      )
    )
      return "20 cm";
    if (names.some((n) => n.includes("bibhitaki"))) return "10-30 meters";
    if (
      names.some(
        (n) => n.includes("wild turmeric") || n.includes("jangli haldi")
      )
    )
      return "100 cm";
    if (
      names.some(
        (n) =>
          n.includes("neem") ||
          n.includes("indian lilac") ||
          n.includes("azadirachta")
      )
    )
      return "15-20 meters";
    if (
      names.some(
        (n) =>
          n.includes("peppermint") || n.includes("mint") || n.includes("mentha")
      )
    )
      return "30-90 cm";
    if (
      names.some(
        (n) => n.includes("lavender") || n.includes("english lavender")
      )
    )
      return "60-90 cm";
    if (names.some((n) => n.includes("rosemary"))) return "1.5 meters";
    if (names.some((n) => n.includes("sage") || n.includes("common sage")))
      return "60-100 cm";
    if (names.some((n) => n.includes("thyme") || n.includes("common thyme")))
      return "20-30 cm";
    if (names.some((n) => n.includes("garlic") || n.includes("allium")))
      return "60-90 cm";
    if (
      names.some(
        (n) => n.includes("echinacea") || n.includes("purple coneflower")
      )
    )
      return "60-120 cm";
    if (names.some((n) => n.includes("calendula") || n.includes("marigold")))
      return "30-60 cm";
    if (
      names.some(
        (n) =>
          n.includes("st. john") ||
          n.includes("st. john's wort") ||
          n.includes("hypericum")
      )
    )
      return "30-90 cm";
    if (names.some((n) => n.includes("dandelion"))) return "10-30 cm";
    if (
      names.some(
        (n) => n.includes("chamomile") || n.includes("german chamomile")
      )
    )
      return "30-60 cm";
    if (names.some((n) => n.includes("spearmint") || n.includes("common mint")))
      return "30-90 cm";
    if (names.some((n) => n.includes("lemongrass") || n.includes("cymbopogon")))
      return "1-2 meters";
    if (
      names.some(
        (n) =>
          n.includes("aloe ferox") ||
          n.includes("bitter aloe") ||
          n.includes("cape aloe")
      )
    )
      return "2-3 meters";
    if (
      names.some(
        (n) =>
          n.includes("shampoo ginger") ||
          n.includes("bitter ginger") ||
          n.includes("zingiber")
      )
    )
      return "1-2 meters";
    if (
      names.some(
        (n) =>
          n.includes("castor") ||
          n.includes("castor bean") ||
          n.includes("ricinus")
      )
    )
      return "2-5 meters";
    if (names.some((n) => n.includes("marshmallow") || n.includes("althaea")))
      return "1-2 meters";
    if (names.some((n) => n.includes("valerian"))) return "1-1.5 meters";
    if (names.some((n) => n.includes("lemon balm") || n.includes("melissa")))
      return "60-90 cm";
    if (
      names.some((n) => n.includes("ginkgo") || n.includes("maidenhair tree"))
    )
      return "20-35 meters";
    if (
      names.some(
        (n) =>
          n.includes("brahmi") ||
          n.includes("bacopa") ||
          n.includes("water hyssop")
      )
    )
      return "20-30 cm";
    if (
      names.some((n) => n.includes("shatavari") || n.includes("wild asparagus"))
    )
      return "1-2 meters";
    if (
      names.some(
        (n) =>
          n.includes("giloy") ||
          n.includes("guduchi") ||
          n.includes("tinospora")
      )
    )
      return "3-4 meters";
    if (
      names.some(
        (n) =>
          n.includes("methi") ||
          n.includes("fenugreek") ||
          n.includes("trigonella")
      )
    )
      return "60-90 cm";
    if (
      names.some(
        (n) =>
          n.includes("ajwain") ||
          n.includes("carom seeds") ||
          n.includes("trachyspermum")
      )
    )
      return "60-90 cm";
    if (
      names.some(
        (n) =>
          n.includes("haritaki") ||
          n.includes("terminalia chebula") ||
          n.includes("chebulic")
      )
    )
      return "15-30 meters";
    if (
      names.some(
        (n) =>
          n.includes("arjuna") ||
          n.includes("arjun tree") ||
          n.includes("terminalia arjuna")
      )
    )
      return "20-25 meters";
    if (
      names.some(
        (n) =>
          n.includes("kalonji") ||
          n.includes("black cumin") ||
          n.includes("nigella")
      )
    )
      return "30-60 cm";
    if (
      names.some(
        (n) =>
          n.includes("manjistha") ||
          n.includes("indian madder") ||
          n.includes("rubia")
      )
    )
      return "1-2 meters";
    if (
      names.some(
        (n) =>
          n.includes("shankhapushpi") ||
          n.includes("aloe weed") ||
          n.includes("convolvulus")
      )
    )
      return "30-60 cm";
    if (
      names.some(
        (n) =>
          n.includes("punarnava") ||
          n.includes("spreading hogweed") ||
          n.includes("boerhavia")
      )
    )
      return "30-60 cm";
    if (
      names.some(
        (n) =>
          n.includes("safed musli") ||
          n.includes("white musli") ||
          n.includes("chlorophytum")
      )
    )
      return "30-45 cm";
    if (
      names.some(
        (n) =>
          n.includes("chirata") ||
          n.includes("chiretta") ||
          n.includes("swertia")
      )
    )
      return "60-120 cm";
    if (
      names.some(
        (n) =>
          n.includes("vijaysar") ||
          n.includes("indian kino") ||
          n.includes("pterocarpus")
      )
    )
      return "30 meters";
    if (
      names.some(
        (n) =>
          n.includes("kutki") ||
          n.includes("katuki") ||
          n.includes("picrorhiza")
      )
    )
      return "15-30 cm";
    if (
      names.some(
        (n) =>
          n.includes("chitrak") ||
          n.includes("ceylon leadwort") ||
          n.includes("plumbago")
      )
    )
      return "1-2 meters";
    if (
      names.some(
        (n) =>
          n.includes("bhringraj") ||
          n.includes("false daisy") ||
          n.includes("eclipta")
      )
    )
      return "30-60 cm";
    if (
      names.some(
        (n) =>
          n.includes("moringa") ||
          n.includes("drumstick tree") ||
          n.includes("m. oleifera")
      )
    )
      return "10-12 meters";
    if (
      names.some(
        (n) =>
          n.includes("nagkesar") ||
          n.includes("nagkesar") ||
          n.includes("mesua")
      )
    )
      return "30 meters";
    if (
      names.some(
        (n) =>
          n.includes("bael") || n.includes("wood apple") || n.includes("aegle")
      )
    )
      return "12-15 meters";
    if (
      names.some(
        (n) =>
          n.includes("karela") ||
          n.includes("bitter gourd") ||
          n.includes("momordica")
      )
    )
      return "5 meters";
    if (
      names.some(
        (n) =>
          n.includes("bala") ||
          n.includes("country mallow") ||
          n.includes("sida")
      )
    )
      return "1-2 meters";
    if (
      names.some(
        (n) =>
          n.includes("guggul") ||
          n.includes("indian bdellium") ||
          n.includes("commiphora")
      )
    )
      return "3-5 meters";
    if (names.some((n) => n.includes("aloe vera") && !n.includes("ferox")))
      return "60-100 cm";
    if (
      names.some(
        (n) =>
          n.includes("cinnamon") ||
          n.includes("true cinnamon") ||
          n.includes("cinnamomum")
      )
    )
      return "10-15 meters";
    if (
      names.some(
        (n) =>
          n.includes("kapur") ||
          n.includes("camphor") ||
          n.includes("cinnamomum camphora")
      )
    )
      return "20-30 meters";
    if (
      names.some(
        (n) =>
          n.includes("ardusi") ||
          n.includes("malabar nut") ||
          n.includes("adhatoda")
      )
    )
      return "2-3 meters";
// Andrographis paniculata (Kalmegh)
    if (names.some((n) => n.includes("kalmegh") || n.includes("andrographis paniculata")))
      return "30-110 cm";
    // Glycyrrhiza glabra (Licorice)
    if (names.some((n) => n.includes("mulethi") || n.includes("glycyrrhiza glabra") || n.includes("licorice")))
      return "1 meter";
    // Piper longum (Long Pepper)
    if (names.some((n) => n.includes("pippali") || n.includes("long pepper") || n.includes("piper longum")))
      return "Under-shrub (creeping)";
    // Silybum marianum (Milk Thistle)
    if (names.some((n) => n.includes("milk thistle") || n.includes("silybum marianum")))
      return "30-200 cm";
    // Panax ginseng (Ginseng)
    if (names.some((n) => n.includes("ginseng") || n.includes("panax ginseng")))
      return "30-60 cm";
    // Gymnema sylvestre (Gudmar)
    if (names.some((n) => n.includes("gudmar") || n.includes("gymnema sylvestre")))
      return "Large climber";
    // Santalum album (Sandalwood)
    if (names.some((n) => n.includes("sandalwood") || n.includes("santalum album") || n.includes("chandana")))
      return "4-9 meters";
    // Saraca asoca (Ashoka)
    if (names.some((n) => n.includes("ashoka") || n.includes("saraca asoca")))
      return "7-10 meters";
    // Rauvolfia serpentina (Sarpagandha)
    if (names.some((n) => n.includes("sarpagandha") || n.includes("rauvolfia serpentina")))
      return "60-90 cm";
    // Elettaria cardamomum (Cardamom)
    if (names.some((n) => n.includes("cardamom") || n.includes("elaichi") || n.includes("elettaria cardamomum")))
      return "2-4 meters";
    // Acorus calamus (Vacha)
    if (names.some((n) => n.includes("vacha") || n.includes("acorus calamus")))
      return "1 meter";
    // Coriandrum sativum (Coriander)
    if (names.some((n) => n.includes("coriander") || n.includes("dhaniya") || n.includes("coriandrum sativum")))
      return "50 cm";
    // Foeniculum vulgare (Fennel)
    if (names.some((n) => n.includes("fennel") || n.includes("saunf") || n.includes("foeniculum vulgare")))
      return "2.5 meters";
    // Vitex negundo (Nirgundi)
    if (names.some((n) => n.includes("nirgundi") || n.includes("vitex negundo")))
      return "2-8 meters";
    // Cassia fistula (Amaltas)
    if (names.some((n) => n.includes("amaltas") || n.includes("cassia fistula")))
      return "10-15 meters";
    // Syzygium aromaticum (Clove)
    if (names.some((n) => n.includes("clove") || n.includes("laung") || n.includes("syzygium aromaticum")))
      return "8-12 meters";
    // Myristica fragrans (Nutmeg)
    if (names.some((n) => n.includes("nutmeg") || n.includes("jaiphal") || n.includes("myristica fragrans")))
      return "10-15 meters";
    // Butea monosperma (Palash)
    if (names.some((n) => n.includes("palash") || n.includes("butea monosperma")))
      return "15 meters";
    // Piper nigrum (Black Pepper)
    if (names.some((n) => n.includes("black pepper") || n.includes("kali mirch") || n.includes("piper nigrum")))
      return "10 meters (climber)";
    // Sida rhombifolia (Mahabala)
    if (names.some((n) => n.includes("mahabala") || n.includes("sida rhombifolia")))
      return "50-120 cm";
    // Tribulus terrestris (Gokshura)
    if (names.some((n) => n.includes("gokshura") || n.includes("tribulus terrestris")))
      return "Prostrate (creeping)";
    // Hygrophila auriculata (Kokilaksha)
    if (names.some((n) => n.includes("kokilaksha") || n.includes("hygrophila auriculata")))
      return "60-150 cm";
    // Sesbania grandiflora (Agati)
    if (names.some((n) => n.includes("agati") || n.includes("sesbania grandiflora")))
      return "3-8 meters";
    // Ficus religiosa (Peepal)
    if (names.some((n) => n.includes("peepal") || n.includes("ficus religiosa")))
      return "30 meters";
    // Ficus benghalensis (Banyan)
    if (names.some((n) => n.includes("banyan") || n.includes("ficus benghalensis") || n.includes("bargad")))
      return "20-30 meters";
    // Hibiscus rosa-sinensis (Hibiscus)
    if (names.some((n) => n.includes("hibiscus") || n.includes("japa") || n.includes("hibiscus rosa-sinensis")))
      return "2.5-5 meters";
    // Rosa damascena (Damask Rose)
    if (names.some((n) => n.includes("damask rose") || n.includes("rosa damascena")))
      return "2.2 meters";
    // Crocus sativus (Saffron)
    if (names.some((n) => n.includes("saffron") || n.includes("kesar") || n.includes("crocus sativus")))
      return "10-30 cm";
    // Avena sativa (Oats)
    if (names.some((n) => n.includes("oats") || n.includes("avena sativa")))
      return "1.5 meters";
    // Urtica dioica (Nettle)
    if (names.some((n) => n.includes("nettle") || n.includes("urtica dioica") || n.includes("bichhu buti")))
      return "1-2 meters";
    // Crataegus monogyna (Hawthorn)
    if (names.some((n) => n.includes("hawthorn") || n.includes("crataegus monogyna")))
      return "5-14 meters";
    // Astragalus propinquus (Astragalus)
    if (names.some((n) => n.includes("astragalus") || n.includes("astragalus propinquus")))
      return "40-100 cm";
    // Sambucus nigra (Elderberry)
    if (names.some((n) => n.includes("elderberry") || n.includes("sambucus nigra")))
      return "6 meters";
    // Passiflora incarnata (Passionflower)
    if (names.some((n) => n.includes("passionflower") || n.includes("passiflora incarnata") || n.includes("krishna kamal")))
      return "2-9 meters";
    // Scutellaria lateriflora (Skullcap)
    if (names.some((n) => n.includes("skullcap") || n.includes("scutellaria lateriflora")))
      return "60-80 cm";
    // Verbascum thapsus (Mullein)
    if (names.some((n) => n.includes("mullein") || n.includes("verbascum thapsus")))
      return "2 meters";
    // Plantago ovata (Psyllium)
    if (names.some((n) => n.includes("psyllium") || n.includes("isabgol") || n.includes("plantago ovata")))
      return "10-45 cm";
    // Tanacetum parthenium (Feverfew)
    if (names.some((n) => n.includes("feverfew") || n.includes("tanacetum parthenium")))
      return "60 cm";
    // Arnica montana (Arnica)
    if (names.some((n) => n.includes("arnica") || n.includes("arnica montana")))
      return "30-60 cm";
    // Hamamelis virginiana (Witch Hazel)
    if (names.some((n) => n.includes("witch hazel") || n.includes("hamamelis virginiana")))
      return "3-8 meters";
    // Symphytum officinale (Comfrey)
    if (names.some((n) => n.includes("comfrey") || n.includes("symphytum officinale")))
      return "1 meter";
    // Arctium lappa (Burdock)
    if (names.some((n) => n.includes("burdock") || n.includes("arctium lappa")))
      return "1-2 meters";
    // Hydrastis canadensis (Goldenseal)
    if (names.some((n) => n.includes("goldenseal") || n.includes("hydrastis canadensis")))
      return "15-50 cm";
    // Achillea millefolium (Yarrow)
    if (names.some((n) => n.includes("yarrow") || n.includes("achillea millefolium")))
      return "30-90 cm";
    // Apium graveolens (Celery)
    if (names.some((n) => n.includes("celery") || n.includes("apium graveolens")))
      return "30-100 cm";
    // Capsicum annuum (Cayenne)
    if (names.some((n) => n.includes("cayenne") || n.includes("capsicum annuum")))
      return "0.5-1.5 meters";
    // Carica papaya (Papaya)
    if (names.some((n) => n.includes("papaya") || n.includes("carica papaya")))
      return "2-10 meters";
    // Carthamus tinctorius (Safflower)
    if (names.some((n) => n.includes("safflower") || n.includes("carthamus tinctorius")))
      return "30-150 cm";
    // Centaurium erythraea (Centaury)
    if (names.some((n) => n.includes("centaury") || n.includes("centaurium erythraea")))
      return "10-50 cm";
    // Chelidonium majus (Celandine)
    if (names.some((n) => n.includes("celandine") || n.includes("chelidonium majus")))
      return "30-120 cm";
    // Chrysanthemum morifolium
    if (names.some((n) => n.includes("chrysanthemum") || n.includes("chrysanthemum morifolium")))
      return "30-90 cm";
    // Cimicifuga racemosa (Black Cohosh)
    if (names.some((n) => n.includes("black cohosh") || n.includes("cimicifuga racemosa")))
      return "0.75-2.5 meters";
    // Cinchona officinalis (Quinine)
    if (names.some((n) => n.includes("quinine") || n.includes("cinchona officinalis")))
      return "15-20 meters";
    // Cirsium arvense (Thistle)
    if (names.some((n) => n.includes("thistle") || n.includes("cirsium arvense")))
      return "30-150 cm";
    // Citrus limon (Lemon)
    if (names.some((n) => n.includes("lemon") || n.includes("citrus limon")))
      return "3-6 meters";
    // Coffea arabica (Coffee)
    if (names.some((n) => n.includes("coffee") || n.includes("coffea arabica")))
      return "2-8 meters";
    // Cola nitida (Kola Nut)
    if (names.some((n) => n.includes("kola nut") || n.includes("cola nitida")))
      return "Up to 25 meters";
    // Convallaria majalis (Lily of the Valley)
    if (names.some((n) => n.includes("lily of the valley") || n.includes("convallaria majalis")))
      return "15-30 cm";
    // Coptis chinensis (Goldthread)
    if (names.some((n) => n.includes("goldthread") || n.includes("coptis chinensis")))
      return "10-25 cm";
    // Cucurbita pepo (Pumpkin)
    if (names.some((n) => n.includes("pumpkin") || n.includes("cucurbita pepo")))
      return "Vine (3-10 meters long)";
    // Cupressus sempervirens (Cypress)
    if (names.some((n) => n.includes("cypress") || n.includes("cupressus sempervirens")))
      return "Up to 35 meters";
    // Datura stramonium (Jimson Weed)
    if (names.some((n) => n.includes("jimson weed") || n.includes("datura stramonium")))
      return "60-150 cm";
    // Digitalis purpurea (Foxglove)
    if (names.some((n) => n.includes("foxglove") || n.includes("digitalis purpurea")))
      return "1-2 meters";
    // Dioscorea villosa (Wild Yam)
    if (names.some((n) => n.includes("wild yam") || n.includes("dioscorea villosa")))
      return "Vine (2-6 meters long)";
    // Ephedra sinica (Ma Huang)
    if (names.some((n) => n.includes("ma huang") || n.includes("ephedra sinica")))
      return "30-60 cm";
    // Eucalyptus globulus
    if (names.some((n) => n.includes("eucalyptus") || n.includes("eucalyptus globulus")))
      return "30-55 meters";
    // Euphrasia officinalis (Eyebright)
    if (names.some((n) => n.includes("eyebright") || n.includes("euphrasia officinalis")))
      return "5-25 cm";
    // Fragaria vesca (Wild Strawberry)
    if (names.some((n) => n.includes("wild strawberry") || n.includes("fragaria vesca")))
      return "5-20 cm";
    // Fraxinus excelsior (Ash)
    if (names.some((n) => n.includes("ash tree") || n.includes("fraxinus excelsior")))
      return "20-35 meters";
    // Fucus vesiculosus (Bladderwrack)
    if (names.some((n) => n.includes("bladderwrack") || n.includes("fucus vesiculosus")))
      return "Up to 90 cm";
    // Fumaria officinalis (Fumitory)
    if (names.some((n) => n.includes("fumitory") || n.includes("fumaria officinalis")))
      return "10-50 cm";
    // Galium aparine (Cleavers)
    if (names.some((n) => n.includes("cleavers") || n.includes("galium aparine")))
      return "1-1.5 meters (trailing)";

    return "N/A";
  };
  return (
    <div className="relative w-[250px] h-[350px] flex flex-col justify-end">
      <img
        className="absolute -top-2 translate-x-[50%] right-[50%] z-10"
        src={resolveImg(
          (plantDetails?.ai_images && plantDetails.ai_images[0]) ||
            (plantDetails?.org_images && plantDetails.org_images[0]) ||
            (plantDetails?.image && plantDetails.image !== "NOT AVAILABLE"
              ? plantDetails.image
              : null) ||
            getLocalImageForPlant() ||
            Placeholder
        )}
        alt={plantDetails.common_names[0]}
        width={180}
      />

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger className="absolute top-10 w-max">
            {/* smart pick */}
            {/* <Badge
              variant="secondary"
              className="glassmorphism text-white hover:text-black hover:bg-white rounded-full p-2"
            >
              <WandSparkles className="w-4 h-4" />
              
            </Badge> */}
          </TooltipTrigger>
          <TooltipContent className="rounded-full font-medium text-[12px] glassmorphism text-white shadow-xl mb-1">
            <p>{t("aiSuggested")}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <div className="relative w-[250px] h-[270px] flex flex-col items-center glassmorphism rounded-lg border-none p-5 leaf-card">
        {isAuthenticated ? (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              isBookmarked(plantDetails.plant_id)
                ? removeBookmark(plantDetails.plant_id)
                : addBookmark(plantDetails.plant_id);
            }}
            className="absolute right-4 top-[70px] z-10 hover:scale-125 transition-transform"
            title={
              isBookmarked(plantDetails.plant_id)
                ? t("removeBookmark")
                : t("bookmarkThisPlant")
            }
          >
            {isBookmarked(plantDetails.plant_id) ? (
              <BookmarkCheck className="w-4 h-4 text-lime-400" />
            ) : (
              <Bookmark className="w-4 h-4 text-white" />
            )}
          </button>
        ) : (
          <Bookmark className="w-4 h-4 absolute right-4 top-[70px] text-white" />
        )}
        <div className="w-full h-[70%] flex flex-col items-center justify-between mt-[70px]">
          <p className="text-white font-medium text-lg">{getDisplayName()}</p>
          <div className="w-full flex items-center justify-between">
            <Label className="text-white">{t("family")}</Label>
            <Badge className="glassmorphism text-white" variant={"outline"}>
              {plantDetails.family}
            </Badge>
          </div>
          <div className="w-full flex items-center justify-between">
            <Label className="text-white">{t("genus")}</Label>
            <Badge className="glassmorphism text-white" variant={"outline"}>
              {plantDetails.genus}
            </Badge>
          </div>
          <div className="w-full flex items-center justify-between">
            <Label className="text-white">{t("size")}</Label>
            <Badge className="glassmorphism text-white" variant={"outline"}>
              {getDisplaySize()}
            </Badge>
          </div>
          <Link to={`/explore-plants/${plantDetails.plant_id}`}>
            <Badge
              className="cursor-pointer py-2 px-4 relative -bottom-1"
              variant="outline"
            >
              {t("viewMore")} <Leaf className="w-3 h-3 ml-1" />
            </Badge>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default memo(PlantCard);
