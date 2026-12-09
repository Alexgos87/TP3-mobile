import { collection, doc, getDocs, setDoc } from "firebase/firestore"; 
import { db } from "@/firebaseConfig";
import { Badge } from "@/types/badge";

interface ApiResponse {
  success: boolean;
  error: string;
}

export const getBadges = async (): Promise<Badge[]> => {
  // getDocs  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_all_documents_in_a_collection
  const snapshot = await getDocs(collection(db, "badges"));
  return snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }) as Badge);
};

export const creerBadge = async (uid: string, nom: string, coffres: string[]): Promise<ApiResponse> => {
  try {
    // setDoc   https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#set_a_document
    await setDoc(doc(db, "badges", uid), { nom, coffres, actif: true });
    return { success: true, error: "" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Impossible d'enregistrer le badge. Vérifie ta connexion." };
  }
};