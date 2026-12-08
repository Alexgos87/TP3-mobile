interface ResultatValidation {
  erreur: string; 
  min: number;
  max: number;
}

export const validerCoffre = (
  nom: string,
  code: string,
  tempMin: string,
  tempMax: string
): ResultatValidation => {
  const refus = (message: string) => ({ erreur: message, min: 0, max: 0 });

  if (nom.trim() === "") {
    return refus("Le nom est obligatoire");
  }
  
  // repris de nouveau
  // https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide/Regular_expressions
  if (!/^\d{4}$/.test(code)) {
    return refus("Le code doit contenir exactement 4 chiffres");
  }

  // repris de nouveau
  // Number et isNaN  https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN
  const min = Number(tempMin.replace(",", "."));
  const max = Number(tempMax.replace(",", "."));
  if (tempMin.trim() === "" || isNaN(min)) {
    return refus("La température minimale doit être un nombre");
  }
  if (tempMax.trim() === "" || isNaN(max)) {
    return refus("La température maximale doit être un nombre");
  }
  if (min >= max) {
    return refus("La température minimale doit être plus petite que la maximale");
  }

  return { erreur: "", min, max };
};