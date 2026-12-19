import { readFileSync } from "node:fs";
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "pdd-rx-test",
    firestore: {
      rules: readFileSync("../firestore.rules", "utf8")
    }
  });
});

after(async () => {
  await testEnv?.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

test("1. Unauthenticated access is denied", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(unauthDb, "users/userA")));
  await assertFails(setDoc(doc(unauthDb, "users/userA"), { uid: "userA" }));
  await assertFails(getDoc(doc(unauthDb, "users/userA/profile/medical_id")));
});

test("2. User A accessing User A's records succeeds", async () => {
  const dbA = testEnv.authenticatedContext("userA").firestore();
  await assertSucceeds(setDoc(doc(dbA, "users/userA"), { uid: "userA", name: "Aarav" }));
  await assertSucceeds(getDoc(doc(dbA, "users/userA")));
  await assertSucceeds(
    setDoc(doc(dbA, "users/userA/profile/medical_id"), { userId: "userA", bloodType: "O+" })
  );
  await assertSucceeds(
    setDoc(doc(dbA, "users/userA/prescriptions/rx1"), { userId: "userA", medicationName: "Amoxicillin" })
  );
});

test("3. User A accessing User B's private records fails", async () => {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const adminDb = ctx.firestore();
    await setDoc(doc(adminDb, "users/userB"), { uid: "userB", name: "Priya" });
    await setDoc(doc(adminDb, "users/userB/profile/medical_id"), { userId: "userB", bloodType: "A+" });
    await setDoc(doc(adminDb, "users/userB/prescriptions/rxB"), { userId: "userB", medicationName: "Metformin" });
  });

  const dbA = testEnv.authenticatedContext("userA").firestore();
  await assertFails(getDoc(doc(dbA, "users/userB")));
  await assertFails(getDoc(doc(dbA, "users/userB/profile/medical_id")));
  await assertFails(getDoc(doc(dbA, "users/userB/prescriptions/rxB")));
  await assertFails(getDoc(doc(dbA, "users/userB/family/m1")));
  await assertFails(getDoc(doc(dbA, "users/userB/sos_alerts/sos1")));
});

test("4. Unauthorized writes and mismatched ownership fail", async () => {
  const dbA = testEnv.authenticatedContext("userA").firestore();
  // Cross-user write
  await assertFails(setDoc(doc(dbA, "users/userB"), { uid: "userB" }));
  // Spoofed userId inside own subcollection
  await assertFails(
    setDoc(doc(dbA, "users/userA/prescriptions/rxSpoof"), { userId: "userB" })
  );
  // Unknown top-level collection
  await assertFails(setDoc(doc(dbA, "public_patients/p1"), { name: "leak" }));
  // Tampering/deleting SOS alert
  await assertSucceeds(
    setDoc(doc(dbA, "users/userA/sos_alerts/sos1"), { userId: "userA", status: "DISPATCHED" })
  );
  await assertFails(deleteDoc(doc(dbA, "users/userA/sos_alerts/sos1")));
});

test("5. Legitimate SOS & chat operations succeed", async () => {
  const dbA = testEnv.authenticatedContext("userA").firestore();
  await assertSucceeds(
    setDoc(doc(dbA, "users/userA/sos_alerts/sosValid"), { userId: "userA", status: "DISPATCHED" })
  );
  await assertSucceeds(getDoc(doc(dbA, "users/userA/sos_alerts/sosValid")));
  await assertSucceeds(
    setDoc(doc(dbA, "users/userA/chats/s1/messages/m1"), { text: "Hello", fromUser: true })
  );
});

test("6. Family records follow owner-only dependent authorization policy", async () => {
  const dbA = testEnv.authenticatedContext("userA").firestore();
  const dbB = testEnv.authenticatedContext("userB").firestore();
  await assertSucceeds(
    setDoc(doc(dbA, "users/userA/family/fam1"), { userId: "userA", name: "Dependent" })
  );
  await assertFails(getDoc(doc(dbB, "users/userA/family/fam1")));
  await assertFails(setDoc(doc(dbB, "users/userA/family/fam2"), { userId: "userB", name: "Rogue" }));
});
