import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  setDoc,
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy,
  limit as firestoreLimit,
  writeBatch,
  increment,
  Timestamp
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { Article, Category, StaticPage, ContactMessage } from "@/app/types/article";
import { SiteSettings, DEFAULT_SETTINGS } from "@/app/types/settings";

const ARTICLES_COLLECTION = "articles";
const SETTINGS_COLLECTION = "settings";
const CATEGORIES_COLLECTION = "categories";
const PAGES_COLLECTION = "pages";
const MESSAGES_COLLECTION = "messages";
const SETTINGS_DOC_ID = "site_config";

export const getArticles = async (maxLimit?: number, category?: string): Promise<Article[]> => {
  try {
    let q = query(collection(db, ARTICLES_COLLECTION), orderBy("date", "desc"));
    if (category) {
      q = query(q, where("category", "==", category));
    }
    const limitedQuery = maxLimit ? query(q, firestoreLimit(maxLimit)) : q;
    const snap = await getDocs(limitedQuery);
    return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Article[];
  } catch (e) {
    console.error("Error fetching articles:", e);
    return [];
  }
};

export const getArticleById = async (id: string): Promise<Article | null> => {
  const docRef = doc(db, ARTICLES_COLLECTION, id);
  const snap = await getDoc(docRef);
  return snap.exists() ? { id: snap.id, ...snap.data() } as Article : null;
};

export const getArticlesByCategory = async (categoryName: string): Promise<Article[]> => {
  return getArticles(undefined, categoryName);
};

export const getFeaturedArticle = async (): Promise<Article | null> => {
  const q = query(collection(db, ARTICLES_COLLECTION), where("isFeatured", "==", true), firestoreLimit(1));
  const snap = await getDocs(q);
  return !snap.empty ? { id: snap.docs[0].id, ...snap.docs[0].data() } as Article : null;
};

export const getArticleBySlug = async (slug: string): Promise<Article | null> => {
  const q = query(collection(db, ARTICLES_COLLECTION), where("slug", "==", slug), firestoreLimit(1));
  const snap = await getDocs(q);
  return !snap.empty ? { id: snap.docs[0].id, ...snap.docs[0].data() } as Article : null;
};

export const getPages = async (): Promise<StaticPage[]> => {
  const snap = await getDocs(collection(db, PAGES_COLLECTION));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as StaticPage[];
};

export const getPageBySlug = async (slug: string): Promise<StaticPage | null> => {
  const q = query(collection(db, PAGES_COLLECTION), where("slug", "==", slug), firestoreLimit(1));
  const snap = await getDocs(q);
  return !snap.empty ? { id: snap.docs[0].id, ...snap.docs[0].data() } as StaticPage : null;
};

export const getPageById = async (id: string): Promise<StaticPage | null> => {
  const snap = await getDoc(doc(db, PAGES_COLLECTION, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } as StaticPage : null;
};

export const createPage = async (page: Omit<StaticPage, 'id'>) => {
  return await addDoc(collection(db, PAGES_COLLECTION), page);
};

export const updatePage = async (id: string, page: Partial<StaticPage>) => {
  return await updateDoc(doc(db, PAGES_COLLECTION, id), page);
};

export const deletePage = async (id: string) => {
  return await deleteDoc(doc(db, PAGES_COLLECTION, id));
};

export const sendContactMessage = async (msg: Omit<ContactMessage, 'id' | 'date' | 'read'>) => {
  return await addDoc(collection(db, MESSAGES_COLLECTION), {
    ...msg,
    date: new Date().toISOString(),
    read: false
  });
};

export const getMessages = async (): Promise<ContactMessage[]> => {
  const q = query(collection(db, MESSAGES_COLLECTION), orderBy("date", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as ContactMessage[];
};

export const markMessageRead = async (id: string) => {
  return await updateDoc(doc(db, MESSAGES_COLLECTION, id), { read: true });
};

export const deleteMessage = async (id: string) => {
  return await deleteDoc(doc(db, MESSAGES_COLLECTION, id));
};

export const getCategories = async (): Promise<Category[]> => {
  const snap = await getDocs(query(collection(db, CATEGORIES_COLLECTION), orderBy("order", "asc")));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Category[];
};

export const getCategoryBySlug = async (slug: string): Promise<Category | null> => {
  const q = query(collection(db, CATEGORIES_COLLECTION), where("slug", "==", slug), firestoreLimit(1));
  const snap = await getDocs(q);
  return !snap.empty ? { id: snap.docs[0].id, ...snap.docs[0].data() } as Category : null;
};

export const addCategory = async (data: any) => addDoc(collection(db, CATEGORIES_COLLECTION), data);
export const updateCategory = async (id: string, data: any) => updateDoc(doc(db, CATEGORIES_COLLECTION, id), data);
export const deleteCategory = async (id: string) => deleteDoc(doc(db, CATEGORIES_COLLECTION, id));

export const getSiteSettings = async (): Promise<SiteSettings> => {
  try {
    const snap = await getDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID));
    return snap.exists() ? { ...DEFAULT_SETTINGS, ...snap.data() } as SiteSettings : DEFAULT_SETTINGS;
  } catch (e) {
    console.error("Error fetching site settings:", e);
    return DEFAULT_SETTINGS;
  }
};

export const updateSiteSettings = async (settings: SiteSettings) => {
  return await setDoc(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID), settings, { merge: true });
};

export const createArticle = async (article: any) => addDoc(collection(db, ARTICLES_COLLECTION), { ...article, views: 0, date: new Date().toISOString() });
export const updateArticle = async (id: string, data: any) => updateDoc(doc(db, ARTICLES_COLLECTION, id), data);
export const deleteArticle = async (id: string) => deleteDoc(doc(db, ARTICLES_COLLECTION, id));

export const seedInitialData = async (articles: Article[]) => {
  const batch = writeBatch(db);
  batch.set(doc(db, SETTINGS_COLLECTION, SETTINGS_DOC_ID), DEFAULT_SETTINGS);
  
  const cats = ['Software', 'Hardware', 'Mobile', 'Gaming', 'Space', 'Auto'];
  cats.forEach((c, i) => {
    batch.set(doc(collection(db, CATEGORIES_COLLECTION)), { name: c, slug: c.toLowerCase(), order: i + 1, articleCount: 0, totalViews: 0 });
  });

  articles.forEach(a => {
    const { id, ...data } = a;
    batch.set(doc(collection(db, ARTICLES_COLLECTION)), { ...data, views: data.views || 0, date: data.date || new Date().toISOString() });
  });

  return await batch.commit();
};
