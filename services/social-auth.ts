import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

import type { AuthCredential } from "@react-native-firebase/auth";
import { ApiError } from "./fetcher";

export type SocialProvider = "google" | "apple" | "facebook";

type ExpoExtra = {
  googleWebClientId?: string | null;
  googleIosClientId?: string | null;
  firebaseApiKey?: string | null;
  facebookAppId?: string | null;
  facebookClientToken?: string | null;
  facebookContinueUri?: string | null;
};

type AuthModule = typeof import("@react-native-firebase/auth");

function extra(): ExpoExtra {
  return (Constants.expoConfig?.extra ?? {}) as ExpoExtra;
}

/** Expo can deliver a missing extra value as `{}`, which is truthy. */
function configured(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function authModule(): AuthModule {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("@react-native-firebase/auth") as AuthModule;
}

async function blivapIdToken(credential: AuthCredential): Promise<string> {
  const auth = authModule();
  const signedIn = await auth.signInWithCredential(auth.getAuth(), credential);
  return auth.getIdToken(signedIn.user);
}

function cancelled(code: string): Error {
  const error = new Error("cancelled");
  return Object.assign(error, { code });
}

function errorCode(error: unknown): string {
  if (!error || typeof error !== "object" || !("code" in error)) return "";
  return String((error as { code?: string }).code ?? "");
}

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message ?? "");
  }
  return "";
}

export function isSocialCancelled(error: unknown): boolean {
  const code = errorCode(error);
  const message = errorText(error);
  return (
    code === "SIGN_IN_CANCELLED" ||
    code === "ERR_REQUEST_CANCELED" ||
    code === "ERR_CANCELED" ||
    code === "RequestCanceledException" ||
    code === "-5" ||
    message === "cancelled" ||
    /user canceled the authorization attempt/i.test(message)
  );
}

export function socialAuthErrorMessage(error: unknown): string | null {
  if (isSocialCancelled(error)) return null;

  if (error instanceof ApiError) {
    const message = error.message.trim();
    if (
      /registration\s*required|sign\s*up\s*required|complete\s*registration/i.test(
        message,
      )
    ) {
      return "Could not finish signing in. Please try again.";
    }
    if (message && message !== "invalid credentials") return message;
    if (error.status === 400) {
      return "This account could not be signed in. Check that the provider shared an email address.";
    }
    if (error.status === 401) {
      return "Could not verify that social account. Please try again.";
    }
    if (error.status === 409) {
      return "This email is already linked to a different sign-in method.";
    }
    if (error.status === 503) {
      return "Social sign-in is temporarily unavailable. Please try again shortly.";
    }
    return "Could not sign in with that account";
  }

  const code = errorCode(error);
  if (
    code === "auth/account-exists-with-different-credential" ||
    code === "auth/credential-already-in-use"
  ) {
    return "An account already exists with this email using a different sign-in method";
  }
  if (
    code === "auth/operation-not-allowed" ||
    code === "auth/configuration-not-found"
  ) {
    return "Social sign-in is not enabled yet. Ask an admin to turn on Authentication providers in Firebase.";
  }
  if (code === "auth/invalid-credential" || code === "auth/invalid-idp-response") {
    return "Could not verify that social account. Please try again.";
  }
  if (code === "DEVELOPER_ERROR" || code === "10") {
    return "Google sign-in is not configured for this app build.";
  }
  if (code === "PLAY_SERVICES_NOT_AVAILABLE") {
    return "Google Play Services is required for Google sign-in.";
  }
  if (
    code === "RequestUnknownException" ||
    code === "RequestFailedException" ||
    code === "ERR_REQUEST_UNKNOWN" ||
    code === "ERR_REQUEST_FAILED" ||
    /authorization attempt failed/i.test(errorText(error))
  ) {
    return "Apple sign-in could not finish. Sign in to your Apple Account in Settings and try again.";
  }

  const message = errorText(error);
  if (message && !/Exception:/.test(message)) {
    return message;
  }
  return "Could not sign in with that account";
}

async function googleIdToken(): Promise<string> {
  const webClientId = extra().googleWebClientId;
  const iosClientId = extra().googleIosClientId;
  if (!configured(webClientId)) {
    throw new Error(
      "Google sign-in is not configured. Set GOOGLE_WEB_CLIENT_ID and restart the app.",
    );
  }

  const { GoogleSignin } =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("@react-native-google-signin/google-signin") as typeof import("@react-native-google-signin/google-signin");
  GoogleSignin.configure({
    webClientId,
    ...(configured(iosClientId) ? { iosClientId } : {}),
  });
  if (Platform.OS === "android") {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  }

  const response = await GoogleSignin.signIn();
  if (response.type === "cancelled") {
    throw cancelled("SIGN_IN_CANCELLED");
  }
  if (!response.data?.idToken) {
    throw new Error("Google did not return a sign-in token");
  }

  const auth = authModule();
  return blivapIdToken(auth.GoogleAuthProvider.credential(response.data.idToken));
}

async function appleIdToken(): Promise<string> {
  if (Platform.OS !== "ios") {
    throw new Error("Apple sign-in is available on iPhone");
  }

  const AppleAuthentication =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("expo-apple-authentication") as typeof import("expo-apple-authentication");
  const Crypto =
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("expo-crypto") as typeof import("expo-crypto");

  const available = await AppleAuthentication.isAvailableAsync();
  if (!available) {
    throw new Error("Apple sign-in is not available on this device");
  }

  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  );
  const apple = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });
  if (!apple.identityToken) {
    throw new Error("Apple did not return a sign-in token");
  }

  const auth = authModule();
  const credential = auth.AppleAuthProvider.credential(
    apple.identityToken,
    rawNonce,
    apple.fullName ?? undefined,
  );
  return blivapIdToken(credential);
}

const FACEBOOK_CONTINUE_URI = "https://blivap.web.app/facebook-auth.html";

function queryValue(value: unknown): string | null {
  if (typeof value === "string" && value.length > 0) return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return null;
}

async function facebookIdToken(): Promise<string> {
  const apiKey = extra().firebaseApiKey;
  const configuredContinueUri = extra().facebookContinueUri;
  const continueUri = configured(configuredContinueUri)
    ? configuredContinueUri
    : FACEBOOK_CONTINUE_URI;
  if (!configured(apiKey)) {
    throw new Error(
      "Facebook sign-in is not configured. Add a Firebase API key and restart the app.",
    );
  }

  const createdResponse = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerId: "facebook.com",
        continueUri,
        oauthScope: "email",
      }),
    },
  );
  const created = (await createdResponse.json()) as {
    authUri?: string;
    sessionId?: string;
    error?: { message?: string };
  };
  if (!created.authUri || !created.sessionId) {
    throw new Error(
      created.error?.message || "Could not start Facebook sign-in",
    );
  }

  const returnUrl = Linking.createURL("facebook-auth");
  const result = await WebBrowser.openAuthSessionAsync(
    created.authUri,
    returnUrl,
  );
  if (result.type === "cancel" || result.type === "dismiss") {
    throw cancelled("ERR_CANCELED");
  }
  if (result.type !== "success") {
    throw new Error("Facebook sign-in did not finish");
  }

  const parsed = Linking.parse(result.url);
  const params = parsed.queryParams ?? {};
  if (queryValue(params.error)) {
    throw cancelled("ERR_CANCELED");
  }

  const requestUri = new URL(continueUri);
  for (const [key, value] of Object.entries(params)) {
    const text = queryValue(value);
    if (text) requestUri.searchParams.set(key, text);
  }

  const signedResponse = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestUri: requestUri.toString(),
        sessionId: created.sessionId,
        returnSecureToken: true,
        returnIdpCredential: true,
      }),
    },
  );
  const signed = (await signedResponse.json()) as {
    idToken?: string;
    error?: { message?: string };
  };
  if (!signed.idToken) {
    const message = signed.error?.message ?? "";
    if (/INVALID_SESSION_ID|access_denied|user_denied/i.test(message)) {
      throw cancelled("ERR_CANCELED");
    }
    throw new Error(
      message.replace(/^[^:]+:\s*/, "") ||
        "Could not verify that Facebook account. Please try again.",
    );
  }
  return signed.idToken;
}

export async function firebaseIdToken(
  provider: SocialProvider,
): Promise<string> {
  if (provider === "google") return googleIdToken();
  if (provider === "apple") return appleIdToken();
  return facebookIdToken();
}

export async function signOutSocialProviders(): Promise<void> {
  try {
    const { GoogleSignin } =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require("@react-native-google-signin/google-signin") as typeof import("@react-native-google-signin/google-signin");
    if (GoogleSignin.hasPreviousSignIn()) {
      await GoogleSignin.signOut();
    }
  } catch {
    // Local session still ends if Google is unavailable.
  }

  try {
    const { NativeModules } =
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require("react-native") as typeof import("react-native");
    if (NativeModules.FBLoginManager) {
      const LoginManager =
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        require("react-native-fbsdk-next/lib/module/FBLoginManager").default as typeof import("react-native-fbsdk-next").LoginManager;
      LoginManager.logOut();
    }
  } catch {
    // Local session still ends if Facebook is unavailable.
  }

  try {
    const auth = authModule();
    if (auth.getAuth().currentUser) {
      await auth.signOut(auth.getAuth());
    }
  } catch {
    // Local session still ends if Firebase Auth is unavailable.
  }
}
