import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Coffre } from "@/types/coffre";

export const getCoffres = async (): Promise<Coffre[]> => {
  // query + orderBy  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
  const q = query(collection(db, "coffres"), orderBy("nom"));
  // getDocs  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_all_documents_in_a_collection
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Coffre);
};