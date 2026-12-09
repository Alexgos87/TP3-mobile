import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Mesure } from "@/types/mesure";

// j'ai reutiliser le meme modele que claude avait donner pour l'autre et regarder la doc
export const getDernieresMesures = async (coffreId: string, nombre: number): Promise<Mesure[]> => {
  // where orderBy  limit  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
  const q = query(
    collection(db, "mesures"),
    where("coffre", "==", coffreId),
    orderBy("horodatage", "desc"),
    limit(nombre)
  );
  const snapshot = await getDocs(q); // repris TP1
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Mesure);
};