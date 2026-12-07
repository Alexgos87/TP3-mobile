// Timestamp  https://firebase.google.com/docs/reference/js/firestore_.timestamp
import { Timestamp } from "firebase/firestore";

export interface Coffre {
  id: string;
  nom: string;
  code: string; 
  tempMin: number;
  tempMax: number;
  dateCreation: Timestamp;
}