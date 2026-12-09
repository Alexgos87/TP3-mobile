import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Evenement } from "@/types/evenement";
import { BadgeInconnu } from "@/types/badge";

// demander a claude de me faire le code pour si ouvert
export const estOuvert = async (coffreId: string): Promise<boolean> => {
  // where (== et in)  https://firebase.google.com/docs/firestore/query-data/queries?hl=fr
  // orderBy desc + limit  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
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

export const getEvenements = async (nombre: number, coffreId: string, type: string): Promise<Evenement[]> => {
  // orderBy desc  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
  let q = query(collection(db, "evenements"), orderBy("horodatage", "desc"));

  // where  https://firebase.google.com/docs/firestore/query-data/queries?hl=fr
  if (coffreId !== "") {
    q = query(q, where("coffre", "==", coffreId));
  }
  if (type !== "") {
    q = query(q, where("type", "==", type));
  }
  // limit : seulement les « nombre » plus récents
  q = query(q, limit(nombre));

  // where + orderBy   https://firebase.google.com/docs/firestore/query-data/indexing?hl=fr
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Evenement);
};

// aide de claude pour enlever les doublons
export const getBadgesInconnus = async (): Promise<BadgeInconnu[]> => {
  // meme chose que le filtre « Badge inconnu » du Journal
  const evenements = await getEvenements(200, "", "BADGE_INCONNU");

  // fait par claude je savais pas trop
  // Les événements sont du plus récent au plus ancien :
  // si l'UID n'est pas encore dans parUid, c'est sa tentative la plus récente
  const parUid: Record<string, BadgeInconnu> = {};
  for (let i = 0; i < evenements.length; i++) {
    const e = evenements[i];
    if (e.badge && parUid[e.badge] === undefined) {
      parUid[e.badge] = { uid: e.badge, derniereTentative: e.horodatage };
    }
  }

  // Object.values (vu au TP1)  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Object/values
  return Object.values(parUid);
};