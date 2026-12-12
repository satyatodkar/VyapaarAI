import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

const callVyapaarAI = httpsCallable(functions, "askVyapaarAI", {
  timeout: 70000
});

export async function askVyapaarAI({
  message,
  language = "en",
  businessId = null,
  task = "chat"
}) {
  const result = await callVyapaarAI({ message, language, businessId, task });
  return result.data;
}