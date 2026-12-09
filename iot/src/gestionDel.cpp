#include "gestionDel.h"

const unsigned long LED2_BLINK_TIME = 250;
const int MOTION_BLINK_COUNT = 10;

bool led2Wanted = false;
bool led2Alert = false;
int blinksLeft = 0;
bool isLed2On = false;
unsigned long lastLed2Blink = 0;

void initDels() {
  pinMode(DEL1_PIN, OUTPUT);
  pinMode(DEL2_PIN, OUTPUT);
  pinMode(DEL3_PIN, OUTPUT);
  setDels(false, false, false);
}

// LED 2 follows the safe state when it is not blinking
void setDels(bool del1, bool del2, bool del3) {
  digitalWrite(DEL1_PIN, del1);
  digitalWrite(DEL3_PIN, del3);
  led2Wanted = del2;
  if (!isLed2Blinking()) digitalWrite(DEL2_PIN, del2);
}

void setLed2Alert(bool alert) {
  led2Alert = alert;
  if (alert) {
    blinksLeft = 0;
  } else {
    digitalWrite(DEL2_PIN, led2Wanted);
  }
}

void startLed2Motion() {
  blinksLeft = MOTION_BLINK_COUNT;
  isLed2On = false;
}

bool isLed2Blinking() {
  return led2Alert || blinksLeft > 0;
}

void updateLeds() {
  if (!isLed2Blinking() || millis() - lastLed2Blink < LED2_BLINK_TIME) return;

  lastLed2Blink = millis();
  isLed2On = !isLed2On;
  digitalWrite(DEL2_PIN, isLed2On);

  if (!isLed2On && blinksLeft > 0) {
    blinksLeft--;
    if (blinksLeft == 0) digitalWrite(DEL2_PIN, led2Wanted);
  }
}