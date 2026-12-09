#pragma once
#include <Arduino.h>

enum BadgeStatut {
  BADGE_OK,
  BADGE_INCONNU,
  BADGE_INACTIF_OU_REFUSE
};

extern String coffreCode;
extern float tempMin;
extern float tempMax;
extern bool isSafeLoaded;

void setupFirestore();
bool chargerCoffre();
BadgeStatut verifierBadge(const String& uid);
void logEvent(const char* type, const char* badge = nullptr);
void logMesure(float temperature);
void ajouterBadge(const String& uid);
