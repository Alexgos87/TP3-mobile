import { Timestamp } from "firebase/firestore";

// demander a claude pour donner l'heure 
export const formatDate = (horodatage: Timestamp | null | undefined): string => {
  if (!horodatage || typeof horodatage.toDate !== "function") {
    return "Date invalide";
  }
  return horodatage.toDate().toLocaleString("fr-CA");
};