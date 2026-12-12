import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment
} from "@firebase/rules-unit-testing";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";

const aliceEmail = "alice@example.com";
let testEnv;

function business(ownerId, name = "Asha Foods") {
  return {
    name,
    category: "Food",
    stage: "idea",
    budget: 15000,
    currency: "INR",
    ownerId,
    location: { city: "Pune", state: "Maharashtra" },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
}

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-vyapaarai",
    firestore: {
      rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8")
    }
  });
});

after(async () => {
  await testEnv.cleanup();
});

test("an owner can list their businesses and another user cannot", async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "businesses", "aliceBiz"), {
      ...business("alice"),
      createdAt: new Date(),
      updatedAt: new Date()
    });
    await setDoc(doc(db, "businesses", "bobBiz"), {
      ...business("bob", "Bob Stores"),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  });

  const alice = testEnv.authenticatedContext("alice", { email: aliceEmail });
  const list = query(collection(alice.firestore(), "businesses"), where("ownerId", "==", "alice"));
  const snapshot = await assertSucceeds(getDocs(list));
  assert.equal(snapshot.size, 1);
  assert.equal(snapshot.docs[0].id, "aliceBiz");

  await assertSucceeds(getDoc(doc(alice.firestore(), "businesses", "aliceBiz")));
  await assertFails(getDoc(doc(alice.firestore(), "businesses", "bobBiz")));
  await assertFails(getDocs(query(
    collection(alice.firestore(), "businesses"),
    where("ownerId", "==", "bob")
  )));
  await assertFails(getDocs(collection(testEnv.unauthenticatedContext().firestore(), "businesses")));
});

test("creates enforce owner, size and field limits, and clients cannot delete", async () => {
  await testEnv.clearFirestore();
  const alice = testEnv.authenticatedContext("alice", { email: aliceEmail });
  const ref = doc(alice.firestore(), "businesses", "newBiz");
  await assertSucceeds(setDoc(ref, business("alice")));
  await assertFails(setDoc(doc(alice.firestore(), "businesses", "stolen"), business("bob")));
  await assertFails(setDoc(doc(alice.firestore(), "businesses", "huge"), {
    ...business("alice"),
    name: "A".repeat(101)
  }));
  await assertFails(deleteDoc(ref));

  await assertSucceeds(updateDoc(ref, {
    name: "Asha Snacks",
    updatedAt: serverTimestamp()
  }));
  await assertFails(updateDoc(ref, { ownerId: "bob", updatedAt: serverTimestamp() }));
});

test("the owner can write a subcollection and usage counters stay closed", async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "businesses", "aliceBiz"), {
      ...business("alice"),
      createdAt: new Date(),
      updatedAt: new Date()
    });
  });
  const alice = testEnv.authenticatedContext("alice", { email: aliceEmail });
  const bob = testEnv.authenticatedContext("bob", { email: "bob@example.com" });
  const note = doc(alice.firestore(), "businesses", "aliceBiz", "tasks", "one");
  await assertSucceeds(setDoc(note, { title: "Buy jars" }));
  await assertFails(setDoc(doc(bob.firestore(), "businesses", "aliceBiz", "tasks", "two"), { title: "Nope" }));
  await assertFails(setDoc(doc(alice.firestore(), "usage", "alice"), { count: 0 }));
});

test("a user document stores only their own profile fields", async () => {
  await testEnv.clearFirestore();
  const alice = testEnv.authenticatedContext("alice", { email: aliceEmail });
  const ref = doc(alice.firestore(), "users", "alice");
  await assertSucceeds(setDoc(ref, {
    name: "Alice",
    email: aliceEmail,
    language: "mr",
    createdAt: serverTimestamp()
  }));
  await assertSucceeds(updateDoc(ref, { language: "hi" }));
  await assertFails(updateDoc(ref, { email: "other@example.com" }));
  await assertFails(setDoc(doc(alice.firestore(), "users", "bob"), {
    name: "Bob",
    email: "bob@example.com",
    language: "en",
    createdAt: serverTimestamp()
  }));
});
