export type RecordEntry = {
  accuracy: number;
  error: number;
  timestamp: string;
};

const STORAGE_KEY = "challenge_record";

export function saveRecord(entry: RecordEntry) {
  const records = getRecords();
  records.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function getRecords(): RecordEntry[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function clearRecords() {
  localStorage.removeItem(STORAGE_KEY);
}
