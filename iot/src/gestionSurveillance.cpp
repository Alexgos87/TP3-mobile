#include "DHT.h"
#include "gestionSurveillance.h"
#include "gestionFirestore.h"
#include "gestionMouvement.h"
#include "gestionDel.h"
#include "stateMachine.h"

extern DHT dht;

const unsigned long MONITORING_INTERVAL = 60000;

unsigned long lastMonitoring = 0;
bool isTempAlert = false;
bool wasMotion = false;

void checkTemperature() {
  float temp = dht.readTemperature();
  if (isnan(temp)) {
    Serial.println("DHT22 read error");
    return;
  }

  Serial.printf("Temperature: %.1f C\n", temp);
  logMesure(temp);

  if (!isSafeLoaded) return;

  bool isOutOfRange = temp < tempMin || temp > tempMax;

  if (isOutOfRange && !isTempAlert) {
    isTempAlert = true;
    setLed2Alert(true);
    logEvent("TEMP_ALERTE");
  } else if (!isOutOfRange && isTempAlert) {
    isTempAlert = false;
    setLed2Alert(false);
  }
}

void checkMotion() {
  bool motion = mouvementDetecte();

  if (motion && !wasMotion && isClosed() && !isLed2Blinking()) {
    startLed2Motion();
    logEvent("MOUVEMENT");
  }

  wasMotion = motion;
}

void updateMonitoring() {
  updateLeds();
  checkMotion();

  // aide de Claude : chargerCoffre() bloque la loop pendant la requete Firestore.
  // On attend la fin de la saisie du code pour ne pas manquer les appuis sur les boutons.
  if (isEnteringCode()) return;

  if (lastMonitoring != 0 && millis() - lastMonitoring < MONITORING_INTERVAL) return;
  lastMonitoring = millis();

  chargerCoffre();
  checkTemperature();
}