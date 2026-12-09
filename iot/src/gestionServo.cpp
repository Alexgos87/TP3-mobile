#include "gestionServo.h"

const unsigned long SERVO_TIME = 250;

bool isServoMoving = false;
bool isLocked = false;
unsigned long servoStart = 0;

void lockServo() {
  if (isLocked) return;
  servo.write(180);
  isLocked = true;
  isServoMoving = true;
  servoStart = millis();
}

void unlockServo() {
  if (!isLocked) return;
  servo.write(0);
  isLocked = false;
  isServoMoving = true;
  servoStart = millis();
}

void updateServo() {
  if (isServoMoving && millis() - servoStart >= SERVO_TIME) {
    servo.write(90);
    isServoMoving = false;
  }
}