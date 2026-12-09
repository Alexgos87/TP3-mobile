// Contexte d'auth repris du TP1 
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import React, { createContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from "@/firebaseConfig";
import { User } from "@/types/user";

interface AuthResponse {
  success: boolean;
  error: string;
}

interface AuthContextType {
  isAuthenticated: boolean | undefined;
  user: User | null;
  avatar: string;
  login: (email: string, pass: string) => Promise<AuthResponse>;
  register: (email: string, pass: string, firstName: string, lastName: string, avatarUri: string) => Promise<AuthResponse>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);
  const [avatar, setAvatar] = useState<string>("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Lire le profil avec (getDoc)
        // https://firebase.google.com/docs/firestore/query-data/get-data?hl=fr#get_a_document
        getDoc(doc(db, "users", firebaseUser.uid))
          .then((docSnap) => {
            if (docSnap.exists()) {
              // as User  https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions
              setUser(docSnap.data() as User);
            }
          })
          .catch((err) => console.error("Erreur de lecture du profil :", err));

        // getItem : https://react-native-async-storage.github.io/2.0/Usage/
        AsyncStorage.getItem("avatar-" + firebaseUser.email).then((uri) => {
          if (uri) {
            setAvatar(uri);
          }
        });
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setAvatar("");
        setIsAuthenticated(false);
      }
    });
    return unsub;
  }, []);

  // signInWithEmailAndPassword  https://firebase.google.com/docs/auth/web/password-auth?hl=fr#sign_in_a_user_with_an_email_address_and_password
  const login = (email: string, pass: string): Promise<AuthResponse> => {
    return signInWithEmailAndPassword(auth, email, pass)
      .then(() => {
        return { success: true, error: "" };
      })
      .catch((error) => {
        // Codes d'erreur  https://firebase.google.com/docs/reference/js/auth#autherrorcodes
        let message = "Erreur de connexion (" + error.code + ")";
        if (error.code === "auth/invalid-credential") message = "Courriel ou mot de passe incorrect";
        if (error.code === "auth/invalid-email") message = "Le format du courriel est invalide";
        return { success: false, error: message };
      });
  };

  // createUserWithEmailAndPassword https://firebase.google.com/docs/auth/web/password-auth?hl=fr#create_a_password-based_account
  const register = (
    email: string,
    pass: string,
    firstName: string,
    lastName: string,
    avatarUri: string
  ): Promise<AuthResponse> => {
    return createUserWithEmailAndPassword(auth, email, pass)
      .then((userCredential) => {
        const newUser: User = {
          id: userCredential.user.uid,
          firstName: firstName,
          lastName: lastName,
        };
        setAvatar(avatarUri);
        setUser(newUser);
        // setItem : https://react-native-async-storage.github.io/2.0/Usage/
        AsyncStorage.setItem("avatar-" + email.toLowerCase(), avatarUri);
        // Créer users setDoc 
        // https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#set_a_document
        return setDoc(doc(db, "users", newUser.id), newUser);
      })
      .then(() => {
        return { success: true, error: "" };
      })
      .catch((error) => {
        // Codes d'erreur https://firebase.google.com/docs/reference/js/auth#autherrorcodes
        let message = "Erreur d'inscription (" + error.code + ")";
        if (error.code === "auth/invalid-email") message = "Le format du courriel est invalide";
        if (error.code === "auth/email-already-in-use") message = "Ce courriel est déjà utilisé";
        if (error.code === "auth/weak-password") message = "Mot de passe trop court (6 caractères minimum)";
        return { success: false, error: message };
      });
  };

  // signOut  https://firebase.google.com/docs/auth/web/password-auth?hl=fr#next_steps
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Erreur lors de la déconnexion", e);
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, avatar, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};