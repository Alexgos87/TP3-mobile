import { collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Coffre } from "@/types/coffre";

// repris tp1
interface ApiResponse {
  success: boolean;
  error: string;
}

export const getCoffres = async (): Promise<Coffre[]> => {
  // query + orderBy  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
  const q = query(collection(db, "coffres"), orderBy("nom"));
  // getDocs  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_all_documents_in_a_collection
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Coffre);
};

export const creerCoffre = async (
  id: string,
  nom: string,
  code: string,
  tempMin: number,
  tempMax: number
): Promise<ApiResponse> => {
  try {
    const ref = doc(db, "coffres", id);

    // getDoc  exists()  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_a_document
    const existant = await getDoc(ref);
    if (existant.exists()) {
      return { success: false, error: "Un coffre avec l'identifiant « " + id + " » existe déjà." };
    }

    // setDoc  https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#set_a_document
    // serverTimestamp 
    // https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#server_timestamp
    await setDoc(ref, { nom, code, tempMin, tempMax, dateCreation: serverTimestamp() });
    return { success: true, error: "" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Impossible d'enregistrer le coffre. Vérifie ta connexion." };
  }
};

export const getCoffre = async (id: string): Promise<Coffre | null> => {
  // getDoc  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_a_document
  const snap = await getDoc(doc(db, "coffres", id));
  if (!snap.exists()) {
    return null;
  }
  return { id: snap.id, ...snap.data() } as Coffre;
};

export const modifierCoffre = async (
  id: string,
  nom: string,
  code: string,
  tempMin: number,
  tempMax: number
): Promise<ApiResponse> => {
  try {
    // updateDoc 
    // https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#update-data
    await updateDoc(doc(db, "coffres", id), { nom, code, tempMin, tempMax });
    return { success: true, error: "" };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Impossible de modifier le coffre. Vérifie ta connexion." };
  }
};

export const getNomsCoffres = async (): Promise<Record<string, string>> => {
  const coffres = await getCoffres();
  const noms: Record<string, string> = {};
  for (let i = 0; i < coffres.length; i++) {
    noms[coffres[i].id] = coffres[i].nom;
  }
  return noms;
};