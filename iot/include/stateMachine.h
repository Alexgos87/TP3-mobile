#pragma once

enum State {
  NON_ENREGISTRE,
  OUVERT,
  FERME,
  BADGE_REFUSE,
  BADGE_ACCEPTE,
  SAISIE_CODE,
  MAUVAIS_CODE
};

extern bool isAJustPressed;
extern bool isBJustPressed;

void startStateMachine();
void changeState(State newState);
void updateStateMachine();
bool isClosed();
bool isEnteringCode();