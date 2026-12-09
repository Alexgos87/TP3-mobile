import { Timestamp } from "firebase/firestore";

// demander a claude pour donner l'heure 
export const formatDate = (horodatage: Timestamp | null | undefined): string => {
  if (!horodatage || typeof horodatage.toDate !== "function") {
    return "Date invalide";
  }
  //  toDate  https://firebase.google.com/docs/reference/js/firestore_.timestamp#timestamptodate
  // toLocaleString  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString
  return horodatage.toDate().toLocaleString("fr-CA");
};