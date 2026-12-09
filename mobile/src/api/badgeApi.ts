import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from "firebase/firestore"; 
import { db } from "@/firebaseConfig";
import { Badge } from "@/types/badge";

// presque meme chose de coffreApi (repris du TP1)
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
    // setDoc  https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#set_a_document
    await setDoc(doc(db, "badges", uid), { nom, coffres, actif: true });
    return { success: true, error: "" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Impossible d'enregistrer le badge. Vérifie ta connexion." };
  }
};

export const getBadge = async (uid: string): Promise<Badge | null> => {
  // getDoc  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_a_document
  const snap = await getDoc(doc(db, "badges", uid));
  if (!snap.exists()) {
    return null;
  }
  return { uid: snap.id, ...snap.data() } as Badge;
};

export const modifierBadge = async (
  uid: string,
  nom: string,
  coffres: string[],
  actif: boolean
): Promise<ApiResponse> => {
  try {
    // updateDoc  https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#update-data
    await updateDoc(doc(db, "badges", uid), { nom, coffres, actif });
    return { success: true, error: "" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Impossible de modifier le badge. Vérifie ta connexion." };
  }
};

export const supprimerBadge = async (uid: string): Promise<ApiResponse> => {
  try {
    // deleteDoc  https://firebase.google.com/docs/firestore/manage-data/delete-data?hl=fr#delete_documents
    await deleteDoc(doc(db, "badges", uid));
    return { success: true, error: "" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Impossible de supprimer le badge. Vérifie ta connexion." };
  }
};