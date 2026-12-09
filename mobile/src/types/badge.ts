import { Timestamp } from "firebase/firestore";

export interface Badge {
  uid: string;
  nom: string;
  coffres: string[]; 
  actif: boolean;
}

export interface BadgeInconnu {
  uid: string;
  derniereTentative: Timestamp;
}