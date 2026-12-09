// Timestamp  https://firebase.google.com/docs/reference/js/firestore_.timestamp
import { Timestamp } from "firebase/firestore";

// Types littéraux  https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types
export type TypeEvenement =
  | "OUVERTURE"
  | "FERMETURE"
  | "BADGE_INCONNU"
  | "BADGE_REFUSE"
  | "CODE_ERRONE"
  | "TEMP_ALERTE"
  | "MOUVEMENT";

export interface Evenement {
  id: string;
  type: TypeEvenement;
  coffre: string; 
  badge?: string; 
  horodatage: Timestamp;
}