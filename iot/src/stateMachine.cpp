#include "stateMachine.h"
#include "gestionMatrice.h"
#include "gestionCode.h"
#include "gestionServo.h"
#include "gestionNFC.h"
#include "gestionDel.h"
#include "gestionFirestore.h"

const unsigned long DELAI_RELECTURE = 5000;
const unsigned long DELAI_INACTIVITE = 5000;

const uint8_t TIRETS[] = { SEG_G, SEG_G, SEG_G, SEG_G };

State currentState = NON_ENREGISTRE;
unsigned long derniereRelecture = 0;
unsigned long dernierAppui = 0;
String badgeCourant = "";

// copie le code du coffre (string "2705") dans savedCode
void chargerSavedCode() {
  for (int i = 0; i < 4; i++) {
    savedCode[i] = coffreCode[i] - '0';
  }
}

void enterState(State state) {
  switch (state) {
    case NON_ENREGISTRE:
      fillMatrix(0);
      setDels(true, false, false);
      unlockServo();
      display.setSegments(TIRETS);
      derniereRelecture = 0;
      break;

    case OUVERT:
      fillMatrix(0);
      setDels(true, false, true);
      unlockServo();
      display.clear();
      break;

    case FERME:
      fillMatrix(matrix.Color(255, 0, 0));
      setDels(false, true, true);
      lockServo();
      display.clear();
      break;

    case BADGE_REFUSE:
    case MAUVAIS_CODE:
      flashMatrix(matrix.Color(255, 0, 0));
      break;

    case BADGE_ACCEPTE:
      flashMatrix(matrix.Color(0, 255, 0));
      break;

    case SAISIE_CODE:
      fillMatrix(matrix.Color(0, 255, 0));
      startEnteringCode();
      dernierAppui = millis();
      break;
  }
}

void startStateMachine() {
  currentState = NON_ENREGISTRE;
  enterState(currentState);
}

void changeState(State newState) {
  Serial.printf("Etat : %d -> %d\n", currentState, newState);
  currentState = newState;
  enterState(currentState);
}

void updateStateMachine() {
  switch (currentState) {
    case NON_ENREGISTRE:
      if (derniereRelecture == 0 || millis() - derniereRelecture >= DELAI_RELECTURE) {
        derniereRelecture = millis();
        if (chargerCoffre()) {
          chargerSavedCode();
          changeState(OUVERT);
        }
      }
      break;

    case OUVERT:
      if (isAJustPressed) {
        changeState(FERME);
        logEvent("FERMETURE");
      }
      break;

    case FERME: {
      uint8_t uid[7];
      uint8_t uidLength;
      if (!lireTag(uid, &uidLength)) break;

      badgeCourant = uidEnHex(uid, uidLength);
      Serial.println("Badge lu : " + badgeCourant);

      BadgeStatut statut = verifierBadge(badgeCourant);
      Serial.printf("Statut badge : %d (0=OK, 1=INCONNU, 2=REFUSE)\n", statut);

      if (statut == BADGE_OK) {
        changeState(BADGE_ACCEPTE);
      } else if (statut == BADGE_INCONNU) {
        changeState(BADGE_REFUSE);
        logEvent("BADGE_INCONNU", badgeCourant.c_str());
        ajouterBadge(badgeCourant);
      } else {
        changeState(BADGE_REFUSE);
        logEvent("BADGE_REFUSE", badgeCourant.c_str());
      }
      break;
    }

    case BADGE_REFUSE:
      if (!isFlashing()) changeState(FERME);
      break;

    case BADGE_ACCEPTE:
      if (!isFlashing()) changeState(SAISIE_CODE);
      break;

    case SAISIE_CODE:
      if (isAJustPressed || isBJustPressed) dernierAppui = millis();

      if (enterCode()) {
        display.clear();
        if (sameCode(code, savedCode)) {
          changeState(OUVERT);
          logEvent("OUVERTURE", badgeCourant.c_str());
        } else {
          changeState(MAUVAIS_CODE);
          logEvent("CODE_ERRONE", badgeCourant.c_str());
        }
      } else if (millis() - dernierAppui >= DELAI_INACTIVITE) {
        changeState(FERME);
      }
      break;

    case MAUVAIS_CODE:
      if (!isFlashing()) changeState(FERME);
      break;
  }
}