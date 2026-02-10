
import { CollectionItem } from "../types";

const DB_KEY = 'op_collection_v1';

export const getCollection = (): CollectionItem[] => {
  const data = localStorage.getItem(DB_KEY);
  return data ? JSON.parse(data) : [];
};

export const addToCollection = (item: CollectionItem) => {
  const current = getCollection();
  const updated = [item, ...current];
  localStorage.setItem(DB_KEY, JSON.stringify(updated));
};

export const updateCollectionItem = (item: CollectionItem) => {
  const current = getCollection();
  const updated = current.map(i => i.id === item.id ? item : i);
  localStorage.setItem(DB_KEY, JSON.stringify(updated));
};

export const removeFromCollection = (id: string) => {
  const current = getCollection();
  const updated = current.filter(i => i.id !== id);
  localStorage.setItem(DB_KEY, JSON.stringify(updated));
};

export const clearCollection = () => {
  localStorage.removeItem(DB_KEY);
};
