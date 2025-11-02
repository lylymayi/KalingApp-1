import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useUser as useClerkUser } from "@clerk/clerk-expo";
import { useAuth } from "@clerk/clerk-expo";
import firestore from "@react-native-firebase/firestore";

type EmergencyContact = { name: string; number: string };
type UserProfile = {
  name: string;
  email: string;
  reminders?: string[];
  emergencyContact?: EmergencyContact;
  completedOnboarding?: boolean; // <-- Added this property
};

type UserContextType = {
  profile: UserProfile | null;
  loading: boolean;
  saveProfile: (data: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
};

type UserProviderProps = { children: ReactNode };

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: UserProviderProps) => {
  const { user, isLoaded } = useClerkUser();
  const { signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !user.primaryEmailAddress) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const uid = user.id;
    const userRef = firestore().collection("users").doc(uid);

    userRef.get().then((doc) => {
      if (!doc.exists) {
        // create a new doc
        userRef.set({
          name: "",
          email: user.primaryEmailAddress?.emailAddress || "",
          completedOnboarding: false,
        });
      }
    });

    const unsubscribe = userRef.onSnapshot((doc) => {
      if (doc.exists()) setProfile(doc.data() as UserProfile);
      else
        setProfile({
          name: "",
          email: user.primaryEmailAddress?.emailAddress || "",
          completedOnboarding: false,
        });
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const saveProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    const uid = user.id;
    await firestore()
      .collection("users")
      .doc(uid)
      .set(
        {
          ...profile,
          ...data,
          email: user.primaryEmailAddress?.emailAddress || "",
        },
        { merge: true }
      );
  };

  const logout = async () => {
    await signOut();
    setProfile(null);
  };

  return (
    <UserContext.Provider value={{ profile, loading, saveProfile, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined)
    throw new Error("useUser must be used within a UserProvider");
  return context;
};

export default UserProvider;
