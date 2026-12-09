#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include "addons/TokenHelper.h"
#include <time.h>
#include "gestionFirestore.h"
#include "secrets.h"

FirebaseAuth auth;
FirebaseConfig config;
FirebaseData fbdo;

String coffreCode = "";
float tempMin = 0;
float tempMax = 100;
bool isSafeLoaded = false;

void setupFirestore() {
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("WiFi connected");

  configTime(0, 0, "pool.ntp.org");
  while (time(nullptr) < 1700000000) {
    delay(500);
    Serial.print("*");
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
}

// un number peut arriver en integerValue ou en doubleValue selon l'app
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
  // never print the code (requirement 4.9)
  Serial.printf("Safe loaded: min=%.1f max=%.1f\n", tempMin, tempMax);
  return true;
}

BadgeStatut verifierBadge(const String& uid) {
  String path = "badges/" + uid;
  if (!Firebase.Firestore.getDocument(&fbdo, PROJECT_ID, "", path.c_str(), "")) {
    return BADGE_INCONNU;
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
  if (!Firebase.ready()) {
    Serial.println("Firebase not ready");
    return;
  }

  char date[25];
  dateMaintenant(date, sizeof(date));

  FirebaseJson content;
  content.set("fields/type/stringValue", type);
  content.set("fields/coffre/stringValue", COFFRE_ID);
  if (badge != nullptr) {
    content.set("fields/badge/stringValue", badge);
  }
  content.set("fields/horodatage/timestampValue", date);

  String documentPath = "evenements/" + nouvelId();

  if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", documentPath.c_str(), content.raw())) {
    Serial.println("Event saved: " + documentPath);
  } else {
    Serial.println("Firestore error: " + fbdo.errorReason());
  }
}

void logMesure(float temperature) {
  if (!Firebase.ready()) {
    Serial.println("Firebase not ready");
    return;
  }

  char date[25];
  dateMaintenant(date, sizeof(date));

  FirebaseJson content;
  content.set("fields/coffre/stringValue", COFFRE_ID);
  content.set("fields/temperature/doubleValue", temperature);
  content.set("fields/horodatage/timestampValue", date);

  String documentPath = "mesures/" + nouvelId();

  if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", documentPath.c_str(), content.raw())) {
    Serial.println("Mesure saved: " + documentPath);
  } else {
    Serial.println("Firestore error: " + fbdo.errorReason());
  }
}

void ajouterBadge(const String& uid) {
  if (!Firebase.ready()) {
    Serial.println("Firebase not ready");
    return;
  }

  FirebaseJson vide;
  FirebaseJson content;
  content.set("fields/nom/stringValue", "");
  content.set("fields/actif/booleanValue", false);
  content.set("fields/coffres/arrayValue", vide);

  String documentPath = "badges/" + uid;

  if (Firebase.Firestore.createDocument(&fbdo, PROJECT_ID, "", documentPath.c_str(), content.raw())) {
    Serial.println("Badge ajoute : " + documentPath);
  } else {
    Serial.println("Firestore error: " + fbdo.errorReason());
  }
}