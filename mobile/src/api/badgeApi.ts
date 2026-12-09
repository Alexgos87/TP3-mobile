import { collection, getDocs } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Badge } from "@/types/badge";

export const getBadges = async (): Promise<Badge[]> => {
  // getDocs  https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_all_documents_in_a_collection
  const snapshot = await getDocs(collection(db, "badges"));
  return snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }) as Badge);
};