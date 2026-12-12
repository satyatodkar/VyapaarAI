import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  where
} from "firebase/firestore";
import { db } from "./firebase";

export async function createBusiness(ownerId, data) {
  const ref = await addDoc(collection(db, "businesses"), {
    ...data,
    ownerId,
    currency: "INR",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return ref.id;
}

export async function getBusinesses(ownerId) {
  const q = query(collection(db, "businesses"), where("ownerId", "==", ownerId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function addTransaction(businessId, transaction) {
  const ref = await addDoc(
    collection(db, "businesses", businessId, "transactions"),
    { ...transaction, createdAt: serverTimestamp() }
  );
  return ref.id;
}