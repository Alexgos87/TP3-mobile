import { TypeEvenement } from "@/types/evenement";

interface InfoEvenement {
  libelle: string;
  icone: string;
  couleur: string;
}

// demander a claude comment faire pour chaque constant et les libelle
export const INFOS_EVENEMENTS: Record<TypeEvenement, InfoEvenement> = {
  OUVERTURE: { libelle: "Ouverture", icone: "🔓", couleur: "#1a7f1a" },
  FERMETURE: { libelle: "Fermeture", icone: "🔒", couleur: "#555555" },
  BADGE_INCONNU: { libelle: "Badge inconnu", icone: "❓", couleur: "#b26a00" },
  BADGE_REFUSE: { libelle: "Badge refusé", icone: "⛔", couleur: "#c62828" },
  CODE_ERRONE: { libelle: "Code erroné", icone: "❌", couleur: "#c62828" },
  TEMP_ALERTE: { libelle: "Alerte de température", icone: "🌡️", couleur: "#e65100" },
  MOUVEMENT: { libelle: "Mouvement détecté (intrusion)", icone: "🚨", couleur: "#6a1b9a" },
};

export const infoEvenement = (type: string): InfoEvenement =>
  INFOS_EVENEMENTS[type as TypeEvenement] ?? { libelle: type, icone: "•", couleur: "#333333" };