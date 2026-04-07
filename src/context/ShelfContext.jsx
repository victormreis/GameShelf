import { createContext, useContext, useEffect, useState } from 'react';
import {
  collection, doc, setDoc, deleteDoc, onSnapshot, query,
} from 'firebase/firestore';
import { db }       from '../services/firebase';
import { useAuth }  from './AuthContext';

const ShelfContext = createContext(null);

export const useShelf = () => useContext(ShelfContext);

export const ShelfProvider = ({ children }) => {
  const { user }                   = useAuth();
  const [shelf,   setShelf]        = useState([]);
  const [loading, setLoading]      = useState(false);

  /* Real-time listener — updates shelf whenever Firestore changes */
  useEffect(() => {
    if (!user) { setShelf([]); return; }

    setLoading(true);
    const q     = query(collection(db, 'users', user.uid, 'shelf'));
    const unsub = onSnapshot(q, (snap) => {
      const games = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setShelf(games);
      setLoading(false);
    });
    return unsub;
  }, [user]);

  /* Add or overwrite a game with a given status */
  const addToShelf = async (game, status) => {
    if (!user) return;
    await setDoc(
      doc(db, 'users', user.uid, 'shelf', String(game.id)),
      {
        gameId:           game.id,
        name:             game.name,
        background_image: game.background_image ?? null,
        rating:           game.rating            ?? 0,
        metacritic:       game.metacritic         ?? null,
        genres:           game.genres?.map((g) => g.name)             ?? [],
        platforms:        game.platforms?.map((p) => p.platform.name) ?? [],
        status,
        addedAt: new Date().toISOString(),
      }
    );
  };

  /* Remove a game from the shelf */
  const removeFromShelf = async (gameId) => {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'shelf', String(gameId)));
  };

  /* Change status without touching other fields */
  const updateStatus = async (gameId, status) => {
    if (!user) return;
    await setDoc(
      doc(db, 'users', user.uid, 'shelf', String(gameId)),
      { status },
      { merge: true }
    );
  };

  /* Helper — returns status string or null */
  const getGameStatus = (gameId) =>
    shelf.find((g) => String(g.gameId) === String(gameId))?.status ?? null;

  return (
    <ShelfContext.Provider
      value={{ shelf, loading, addToShelf, removeFromShelf, updateStatus, getGameStatus }}
    >
      {children}
    </ShelfContext.Provider>
  );
};
