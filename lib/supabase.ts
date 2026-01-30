
import { createClient } from 'https://esm.sh/@supabase/supabase-js@^2.45.0';

const supabaseUrl = `https://sniqcxdmxjmoblieoksr.supabase.co`;
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY'; 

const createMockSupabase = () => {
  const listeners = new Set<(event: string, session: any) => void>();

  const store = (key: string) => {
    const data = localStorage.getItem(`volt_mock_${key}`);
    return data ? JSON.parse(data) : [];
  };

  const save = (key: string, data: any) => {
    localStorage.setItem(`volt_mock_${key}`, JSON.stringify(data));
  };

  const getSession = () => {
    const sessionData = localStorage.getItem('volt_mock_session');
    return sessionData ? JSON.parse(sessionData) : null;
  };

  // Helper to create a chainable response
  const createChainable = (data: any, error: any = null) => {
    const promise = Promise.resolve({ data, error });
    return Object.assign(promise, {
      select: () => createChainable(data, error),
      single: () => createChainable(Array.isArray(data) ? data[0] : data, error),
      eq: () => createChainable(data, error),
      order: () => createChainable(data, error),
      match: () => createChainable(data, error),
    });
  };

  return {
    isMock: true,
    auth: {
      getSession: async () => ({ data: { session: getSession() } }),
      onAuthStateChange: (callback: any) => {
        listeners.add(callback);
        const currentSession = getSession();
        if (currentSession) setTimeout(() => callback('SIGNED_IN', currentSession), 0);
        return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
      },
      signUp: async ({ email, password, options }: any) => {
        const user = { id: 'mock-user-' + Math.random().toString(36).substr(2, 9), email, user_metadata: options?.data };
        const session = { user };
        localStorage.setItem('volt_mock_session', JSON.stringify(session));
        listeners.forEach(l => l('SIGNED_UP', session));
        return { data: { user, session }, error: null };
      },
      signOut: async () => {
        localStorage.removeItem('volt_mock_session');
        listeners.forEach(l => l('SIGNED_OUT', null));
        return { error: null };
      },
      getUser: async () => ({ data: { user: getSession()?.user || null } })
    },
    from: (table: string) => ({
      select: (columns: string = '*') => {
        const data = store(table);
        return createChainable(data);
      },
      insert: (data: any | any[]) => {
        const current = store(table);
        const dataArray = Array.isArray(data) ? data : [data];
        const enriched = dataArray.map(d => ({ 
          ...d, 
          id: d.id || Math.random().toString(36).substr(2, 9), 
          created_at: new Date().toISOString() 
        }));
        save(table, [...enriched, ...current]);
        return createChainable(enriched);
      },
      update: (data: any) => {
        // Logic handled in chainable 'eq' usually, but for mock we can just return a handler
        return {
          eq: (col: string, val: any) => {
            const current = store(table);
            const updated = current.map((item: any) => item[col] === val ? { ...item, ...data } : item);
            save(table, updated);
            return createChainable(updated);
          }
        };
      },
      delete: () => ({
        eq: (col: string, val: any) => {
          const current = store(table);
          const filtered = current.filter((item: any) => item[col] !== val);
          save(table, filtered);
          return createChainable(filtered);
        }
      }),
      upsert: (data: any | any[]) => {
        const current = store(table);
        const dataArray = Array.isArray(data) ? data : [data];
        let updated = [...current];
        dataArray.forEach(newItem => {
          const idx = updated.findIndex((item: any) => item.id === newItem.id);
          if (idx > -1) updated[idx] = { ...updated[idx], ...newItem };
          else updated.push({ ...newItem, id: newItem.id || Math.random().toString(36).substr(2, 9) });
        });
        save(table, updated);
        return createChainable(dataArray);
      }
    })
  };
};

const isValidSupabaseKey = supabaseAnonKey && supabaseAnonKey.startsWith('eyJ');

export const supabase: any = isValidSupabaseKey 
  ? { ...createClient(supabaseUrl, supabaseAnonKey), isMock: false }
  : createMockSupabase();
