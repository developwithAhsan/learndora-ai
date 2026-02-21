
import { PDFDocument, User, SolvedProblem, BookNotes } from '../types.ts';

const DB_NAME = 'EduMindDB';
const STORE_PDFS = 'pdfs';
const STORE_PROBLEMS = 'problems';
const STORE_NOTES = 'book_notes';

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 3); // Bump version to 3
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PDFS)) {
        db.createObjectStore(STORE_PDFS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PROBLEMS)) {
        db.createObjectStore(STORE_PROBLEMS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_NOTES)) {
        db.createObjectStore(STORE_NOTES, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const storageService = {
  async savePDF(doc: PDFDocument, blob: Blob): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(STORE_PDFS, 'readwrite');
    const store = tx.objectStore(STORE_PDFS);
    await store.add({ ...doc, blob });
  },

  async getPDFs(userId: string): Promise<PDFDocument[]> {
    const db = await initDB();
    const tx = db.transaction(STORE_PDFS, 'readonly');
    const store = tx.objectStore(STORE_PDFS);
    const request = store.getAll();
    
    return new Promise((resolve) => {
      request.onsuccess = () => {
        const all = request.result as (PDFDocument & { blob: Blob })[];
        resolve(all.filter(d => d.userId === userId));
      };
    });
  },

  async deletePDF(id: string): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(STORE_PDFS, 'readwrite');
    const store = tx.objectStore(STORE_PDFS);
    await store.delete(id);
  },

  async saveProblem(problem: SolvedProblem): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(STORE_PROBLEMS, 'readwrite');
    const store = tx.objectStore(STORE_PROBLEMS);
    await store.add(problem);
  },

  async getProblems(userId: string): Promise<SolvedProblem[]> {
    const db = await initDB();
    const tx = db.transaction(STORE_PROBLEMS, 'readonly');
    const store = tx.objectStore(STORE_PROBLEMS);
    const request = store.getAll();
    return new Promise((resolve) => {
      request.onsuccess = () => {
        const all = request.result as SolvedProblem[];
        resolve(all.filter(p => p.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      };
    });
  },

  async deleteProblem(id: string): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(STORE_PROBLEMS, 'readwrite');
    const store = tx.objectStore(STORE_PROBLEMS);
    await store.delete(id);
  },

  async saveBookNotes(notes: BookNotes): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(STORE_NOTES, 'readwrite');
    const store = tx.objectStore(STORE_NOTES);
    await store.add(notes);
  },

  async getBookNotes(userId: string): Promise<BookNotes[]> {
    const db = await initDB();
    const tx = db.transaction(STORE_NOTES, 'readonly');
    const store = tx.objectStore(STORE_NOTES);
    const request = store.getAll();
    return new Promise((resolve) => {
      request.onsuccess = () => {
        const all = request.result as BookNotes[];
        resolve(all.filter(n => n.userId === userId).sort((a, b) => new Date(b.generatedDate).getTime() - new Date(a.generatedDate).getTime()));
      };
    });
  },

  async deleteBookNotes(id: string): Promise<void> {
    const db = await initDB();
    const tx = db.transaction(STORE_NOTES, 'readwrite');
    const store = tx.objectStore(STORE_NOTES);
    await store.delete(id);
  },

  saveUser(user: User): void {
    localStorage.setItem('edumind_user', JSON.stringify(user));
  },

  getUser(): User | null {
    const data = localStorage.getItem('edumind_user');
    return data ? JSON.parse(data) : null;
  },

  logout(): void {
    localStorage.removeItem('edumind_user');
  }
};
