#pragma once
#include <Arduino.h>

#define DEL1_PIN 5
#define DEL2_PIN 16
#define DEL3_PIN 12

void initDels();
void setDels(bool del1, bool del2, bool del3);
void setLed2Alert(bool alert);
void startLed2Motion();
bool isLed2Blinking();
void updateLeds();