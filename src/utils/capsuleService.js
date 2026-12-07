import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

const CAPSULES_COLLECTION = 'capsules';

export async function addCapsule(userId, capsule) {
  const docRef = await addDoc(collection(db, CAPSULES_COLLECTION), {
    ...capsule,
    userId,
    createdAt: new Date().toISOString(),
  });
  return { id: docRef.id, ...capsule, userId };
}

export async function getUserCapsules(userId) {
  const q = query(
    collection(db, CAPSULES_COLLECTION),
    where('userId', '==', userId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getCapsuleById(id) {
  const docRef = doc(db, CAPSULES_COLLECTION, id);
  const snapshot = await getDoc(docRef);
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

export async function updateCapsule(id, updates) {
  const docRef = doc(db, CAPSULES_COLLECTION, id);
  await updateDoc(docRef, updates);
}

export async function deleteCapsule(id) {
  const docRef = doc(db, CAPSULES_COLLECTION, id);
  await deleteDoc(docRef);
}

export function buildSimpleShareUrl(id) {
  return `${window.location.origin}/view/${id}`;
}