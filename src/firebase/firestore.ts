import {
    disableNetwork,
    enableNetwork,
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager,
} from "firebase/firestore";
import { app } from "./config";

export const db = initializeFirestore(app, {
    localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
    }),
});

export const goOnline = () => enableNetwork(db);
export const goOffline = () => disableNetwork(db);