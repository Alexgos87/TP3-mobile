#include <Arduino.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include "addons/TokenHelper.h"
#include <time.h>
#include "gestionFirestore.h"
#include "secrets.h"

FirebaseAuth auth;
FirebaseConfig config;
FirebaseData fbdo;
FirebaseData fbdoTask;

String coffreCode = "";
float tempMin = 0;
float tempMax = 100;
bool isSafeLoaded = false;

struct Envoi {
  char type[24];
  char badge[24];
  char date[25];
  float temperature;
};

QueueHandle_t fileEnvois;

void tacheEnvoi(void* parametre);

void setupFirestore() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  unsigned long lastPrint = millis();
  while (WiFi.status() != WL_CONNECTED) {
    if (millis() - lastPrint >= 500) {
      lastPrint = millis();
      Serial.print(".");
    }
    yield();
  }
  Serial.println("WiFi connected");

  configTime(0, 0, "pool.ntp.org");
  while (time(nullptr) < 1700000000) {
    if (millis() - lastPrint >= 500) {
      lastPrint = millis();
      Serial.print("*");
    }
    yield();
  }
  Serial.println("Time OK");

  config.api_key = API_KEY;
  config.token_status_callback = tokenStatusCallback;
  if (Firebase.signUp(&config, &auth, "", "")) {
    Serial.println("Firebase OK");
  } else {
    Serial.printf("Firebase error: %s\n", config.signer.signupError.message.c_str());
  }
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // aide de Claude pour trouver la doc et comprendre : https://www.freertos.org/Documentation/02-Kernel/04-API-references/06-Queues/00-QueueManagement
  fileEnvois = xQueueCreate(20, sizeof(Envoi));
  // aide de Claude pour trouver la doc et comprendre : https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/freertos_idf.html
  xTaskCreatePinnedToCore(tacheEnvoi, "envoi", 16 * 1024, nullptr, 1, nullptr, 0);
}

float lireNombre(FirebaseJson& json, const String& champ, float defaut) {
  FirebaseJsonData data;
  if (json.get(data, "fields/" + champ + "/doubleValue")) return data.to<float>();
  if (json.get(data, "fields/" + champ + "/integerValue")) return data.to<String>().toFloat();
  return defaut;
}

void dateMaintenant(char* date, size_t taille) {
  time_t currentTime = time(nullptr);
  strftime(date, taille, "%Y-%m-%dT%H:%M:%SZ", gmtime(&currentTime));
}

String nouvelId() {
  return String((long)time(nullptr)) + "-" + String(millis());
}

bool chargerCoffre() {
  String path = "coffres/" + String(COFFRE_ID);
  if (!Firebase.Firestore.getDocument(&fbdo, PROJECT_ID, "", path.c_str(), "")) {
    Serial.println("Erreur lecture coffre : " + fbdo.errorReason());
    return false;
  }

  FirebaseJson json;
  json.setJsonData(fbdo.payload());
  FirebaseJsonData data;
  if (json.get(data, "fields/code/stringValue")) coffreCode = data.to<String>();
  tempMin = lireNombre(json, "tempMin", tempMin);
  tempMax = lireNombre(json, "tempMax", tempMax);

  isSafeLoaded = true;
  Serial.printf("Safe loaded: min=%.1f max=%.1f\n", tempMin, tempMax);
  return true;
}

BadgeStatut verifierBadge(const String& uid) {
  String path = "badges/" + uid;
  if (!Firebase.Firestore.getDocument(&fbdo, PROJECT_ID, "", path.c_str(), "")) {
    // aide de Claude : 404 = le badge n'existe pas ; autre erreur = probleme reseau
    if (fbdo.httpCode() == 404) return BADGE_INCONNU;
    Serial.println("Erreur lecture badge : " + fbdo.errorReason());
    return BADGE_INACTIF_OU_REFUSE;
  }

  FirebaseJson json;
  json.setJsonData(fbdo.payload());
  FirebaseJsonData data;

  bool actif = json.get(data, "fields/actif/booleanValue") && data.to<bool>();
  if (!actif) return BADGE_INACTIF_OU_REFUSE;

  for (int i = 0; json.get(data, "fields/coffres/arrayValue/values/[" + String(i) + "]/stringValue"); i++) {
    if (data.to<String>() == COFFRE_ID) return BADGE_OK;
  }
  return BADGE_INACTIF_OU_REFUSE;
}

void logEvent(const char* type, const char* badge) {
  Envoi envoi = {};
  strlcpy(envoi.type, type, sizeof(envoi.type));
  if (badge != nullptr) strlcpy(envoi.badge, badge, sizeof(envoi.badge));
  dateMaintenant(envoi.date, sizeof(envoi.date));
  // aide de Claude pour trouver la doc et comprendre : https://www.freertos.org/Documentation/02-Kernel/04-API-references/06-Queues/00-QueueManagement
  xQueueSend(fileEnvois, &envoi, 0);
}


void logMesure(float temperature) {
  Envoi envoi = {};
  envoi.temperature = temperature;
  dateMaintenant(envoi.date, sizeof(envoi.date));
  // aide de Claude pour trouver la doc et comprendre : https://www.freertos.org/Documentation/02-Kernel/04-API-references/06-Queues/00-QueueManagement
  xQueueSend(fileEnvois, &envoi, 0);
}

void tacheEnvoi(void* parametre) {
  Envoi envoi;

  while (true) {
    // aide de Claude pour trouver la doc et comprendre : https://www.freertos.org/Documentation/02-Kernel/04-API-references/06-Queues/00-QueueManagement
    xQueueReceive(fileEnvois, &envoi, portMAX_DELAY);
    Firebase.ready();

    FirebaseJson content;
    String documentPath;

    if (envoi.type[0] != '\0') {
      content.set("fields/type/stringValue", envoi.type);
      content.set("fields/coffre/stringValue", COFFRE_ID);
      if (envoi.badge[0] != '\0') {
        content.set("fields/badge/stringValue", envoi.badge);
      }
      content.set("fields/horodatage/timestampValue", envoi.date);
      documentPath = "evenements/" + nouvelId();
    } else {
      content.set("fields/coffre/stringValue", COFFRE_ID);
      content.set("fields/temperature/doubleValue", envoi.temperature);
      content.set("fields/horodatage/timestampValue", envoi.date);
      documentPath = "mesures/" + nouvelId();
    }

    if (Firebase.Firestore.createDocument(&fbdoTask, PROJECT_ID, "", documentPath.c_str(), content.raw())) {
      Serial.println("Saved: " + documentPath);
    } else {
      Serial.println("Firestore error: " + fbdoTask.errorReason());
    }
  }
}

void ajouterBadge(const String& uid) {
  if (!Firebase.ready()) {
    Serial.println("Firebase not ready");
    return;
  }

  // aide de Claude : JSON ecrit a la main, car FirebaseJson n'envoyait rien pour le tableau vide
  // (Firestore recevait "coffres": {} et repondait "Cannot convert firestore.v1.Value with type unset")
  String content = "{\"fields\":{"
                   "\"nom\":{\"stringValue\":\"\"},"
                   "\"actif\":{\"booleanValue\":false},"
                   "\"coffres\":{\"arrayValue\":{\"values\":[]}}"
                   "}}";

  String documentPath = "badges/" + uid;

  if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", documentPath.c_str(), content.c_str())) {
    Serial.println("Badge ajoute : " + documentPath);
  } else {
    Serial.println("Firestore error: " + fbdo.errorReason());
  }
}
