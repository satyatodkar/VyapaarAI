import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret, defineString } from "firebase-functions/params";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { GoogleGenAI } from "@google/genai";
import {
  InputError,
  assertBusinessId,
  buildContents,
  buildSystemInstruction,
  businessContextFromDoc,
  validateAskInput
} from "./validate.js";

initializeApp();
const db = getFirestore();
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");
const GEMINI_MODEL = defineString("GEMINI_MODEL", { default: "gemini-2.5-flash" });

const REGION = "asia-south1";
const DAILY_LIMIT = 30;
const MAX_OUTPUT_TOKENS = 2048;

function requireUser(request) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Please sign in to use VyapaarAI.");
  }
  if (!request.auth.token?.email_verified) {
    throw new HttpsError("permission-denied", "Verify your email before using VyapaarAI.");
  }
  return request.auth.uid;
}

function invalidArgument(error) {
  if (error instanceof InputError) {
    throw new HttpsError("invalid-argument", error.message);
  }
  throw error;
}

// Returns true when the user is over the daily cap. The write is skipped in that case.
async function quotaBlocked(uid) {
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.collection("usage").doc(uid);
  let blocked = false;
  await db.runTransaction(async (transaction) => {
    const snap = await transaction.get(ref);
    const data = snap.data() || {};
    const current = data.day === day ? Number(data.count) || 0 : 0;
    if (current >= DAILY_LIMIT) {
      blocked = true;
      return;
    }
    blocked = false;
    transaction.set(ref, {
      day,
      count: current + 1,
      updatedAt: FieldValue.serverTimestamp()
    });
  });
  return blocked;
}

export const askVyapaarAI = onCall(
  {
    region: REGION,
    secrets: [GEMINI_API_KEY],
    timeoutSeconds: 60,
    memory: "512MiB",
    maxInstances: 5,
    enforceAppCheck: true
  },
  async (request) => {
    const uid = requireUser(request);
    let parsed;
    try {
      parsed = validateAskInput(request.data);
    } catch (error) {
      invalidArgument(error);
    }

    try {
      let businessContext = "No saved business profile was supplied.";
      if (parsed.businessId) {
        const businessDoc = await db.collection("businesses").doc(parsed.businessId).get();
        const business = businessDoc.data();
        if (!businessDoc.exists || business?.ownerId !== uid) {
          throw new HttpsError("permission-denied", "You do not have access to this business.");
        }
        businessContext = businessContextFromDoc(business);
      }

      if (await quotaBlocked(uid)) {
        throw new HttpsError("resource-exhausted", "Daily AI limit reached. Try again tomorrow.");
      }

      const model = GEMINI_MODEL.value();
      const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
      const response = await ai.models.generateContent({
        model,
        contents: buildContents(parsed.history, businessContext, parsed.message),
        config: {
          systemInstruction: buildSystemInstruction(parsed.languageName, parsed.taskText),
          maxOutputTokens: MAX_OUTPUT_TOKENS
        }
      });
      const answer = typeof response.text === "string" ? response.text.trim() : "";
      if (!answer) throw new Error("Gemini returned an empty response.");

      return {
        success: true,
        answer,
        language: parsed.language,
        task: parsed.task,
        model
      };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      console.error("VyapaarAI Gemini request failed:", error);
      throw new HttpsError("internal", "VyapaarAI could not generate a response. Please try again.");
    }
  }
);

export const deleteBusiness = onCall(
  {
    region: REGION,
    timeoutSeconds: 60,
    memory: "256MiB",
    maxInstances: 5,
    enforceAppCheck: true
  },
  async (request) => {
    const uid = requireUser(request);
    let businessId;
    try {
      businessId = assertBusinessId(request.data?.businessId);
    } catch (error) {
      invalidArgument(error);
    }

    try {
      const ref = db.collection("businesses").doc(businessId);
      const snap = await ref.get();
      if (!snap.exists || snap.data()?.ownerId !== uid) {
        throw new HttpsError("permission-denied", "You do not have access to this business.");
      }
      await db.recursiveDelete(ref);
      return { success: true };
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      console.error("VyapaarAI business delete failed:", error);
      throw new HttpsError("internal", "VyapaarAI could not delete that business. Please try again.");
    }
  }
);
