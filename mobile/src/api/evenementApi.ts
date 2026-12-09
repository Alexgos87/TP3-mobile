import { collection, getDocs, limit, orderBy, query, QueryConstraint, where } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Evenement } from "@/types/evenement";
import { BadgeInconnu } from "@/types/badge";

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

export const getEvenements = async (nombre: number, coffreId: string, type: string): Promise<Evenement[]> => {
  // where  https://firebase.google.com/docs/firestore/query-data/queries?hl=fr
  //  vient de claude et aller voir la docQueryConstraint 
  //  https://firebase.google.com/docs/reference/js/firestore_.queryconstraint
  const filtres: QueryConstraint[] = [];
  if (coffreId !== "") {
    filtres.push(where("coffre", "==", coffreId));
  }
  if (type !== "") {
    filtres.push(where("type", "==", type));
  }

  // claude a fait le flitres 
  // orderBy desc + limit  https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
  // ...filtres (syntaxe de décomposition)  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Operators/Spread_syntax
  // where + orderBy = index composite (lien dans l'erreur)  https://firebase.google.com/docs/firestore/query-data/indexing?hl=fr
  const q = query(collection(db, "evenements"), ...filtres, orderBy("horodatage", "desc"), limit(nombre));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Evenement);
};

// aide de claude pour enlever les doublons
export const getBadgesInconnus = async (): Promise<BadgeInconnu[]> => {
  const evenements = await getEvenements(200, "", "BADGE_INCONNU");


  // fait par claude je savais pas trop
  const parUid: Record<string, BadgeInconnu> = {};
  for (let i = 0; i < evenements.length; i++) {
    const e = evenements[i];
    if (e.badge && parUid[e.badge] === undefined) {
      parUid[e.badge] = { uid: e.badge, derniereTentative: e.horodatage };
    }
  }

  // Object.values   https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Object/values
  return Object.values(parUid);
};