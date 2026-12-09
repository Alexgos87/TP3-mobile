import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Evenement } from "@/types/evenement";

// demander a claude de me faire le code pour si ouvert
export const estOuvert = async (coffreId: string): Promise<boolean> => {
  const q = query(
    collection(db, "evenements"),
    where("coffre", "==", coffreId),
    where("type", "in", ["OUVERTURE", "FERMETURE"]),
    orderBy("horodatage", "desc"),
    limit(1)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return true;
  }
  return snapshot.docs[0].data().type === "OUVERTURE";
};

export const getEvenements = async (nombre: number): Promise<Evenement[]> => {
  // orderBy desc + limit  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
  const q = query(collection(db, "evenements"), orderBy("horodatage", "desc"), limit(nombre));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Evenement);
};