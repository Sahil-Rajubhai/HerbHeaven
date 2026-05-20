import { useGLTF } from "@react-three/drei";
import { useCallback } from "react";

export default function ModelView({ plantId }) {
  let modelMap = new Map();
  modelMap.set("PLT002", "/PlantsModels/tulsi.glb");
  modelMap.set("PLT005", "/PlantsModels/Aloevera.glb");
  modelMap.set("PLT010", "/PlantsModels/neem.glb");
  modelMap.set("PLT016", "/PlantsModels/garlic.glb");
  modelMap.set("PLT031", "/PlantsModels/bacopa.glb");
  modelMap.set("PLT049", "/PlantsModels/nagkesar.glb");
  modelMap.set("PLT056", "/PlantsModels/kapur.glb");
  // const {scene} = useGLTF("/public/models/Rohan.glb");
  const { scene } = useGLTF(modelMap.get(plantId));
  return <primitive object={scene} />;
}
