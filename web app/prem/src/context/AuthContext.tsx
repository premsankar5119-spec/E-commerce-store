import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  college: string;
  branch: string;
  year: string;
  dreamCompany: string;
  placementReadinessScore: number;
  codingStreak: number;
  resumeScore: number;
  mockScore: number;
  aptitudeAccuracy: number;
  skills: string[];
  badges: { id: string; name: string; icon: string; description: string; date: string }[];
  certificates: { id: string; name: string; issuer: string; date: string; verifyId: string }[];
  socialLinks: { github: string; linkedin: string; portfolio: string };
  role: 'student' | 'admin';
  isVerified: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (profile: Omit<UserProfile, 'uid' | 'placementReadinessScore' | 'codingStreak' | 'resumeScore' | 'mockScore' | 'aptitudeAccuracy' | 'skills' | 'badges' | 'certificates' | 'socialLinks' | 'role' | 'isVerified'>) => Promise<void>;
  googleLogin: () => Promise<void>;
  logout: () => void;
  verifyOTP: (code: string) => Promise<boolean>;
  resendOTP: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_USER: UserProfile = {
  uid: 'user_123',
  name: 'Premsankar S',
  email: 'premsankar@college.edu',
  college: 'National Institute of Technology',
  branch: 'Computer Science & Engineering',
  year: '3rd Year',
  dreamCompany: 'Google',
  placementReadinessScore: 78,
  codingStreak: 12,
  resumeScore: 82,
  mockScore: 75,
  aptitudeAccuracy: 84,
  skills: ['React', 'TypeScript', 'Node.js', 'Python', 'Data Structures', 'Algorithms'],
  badges: [
    { id: '1', name: 'Code Warrior', icon: '🔥', description: 'Maintained a 10-day coding streak', date: '2026-07-20' },
    { id: '2', name: 'Aptitude Ace', icon: '🧠', description: 'Scored 90%+ in 3 consecutive mock tests', date: '2026-07-22' },
  ],
  certificates: [
    { id: 'cert_001', name: 'Advanced DSA Masterclass', issuer: 'AuraPrep AI', date: '2026-07-15', verifyId: 'AP-DSA-98231' },
    { id: 'cert_002', name: 'Premium Mock Interview Pass', issuer: 'AuraPrep AI', date: '2026-07-19', verifyId: 'AP-MOCK-34981' }
  ],
  socialLinks: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    portfolio: 'https://portfolio.com'
  },
  role: 'student',
  isVerified: true
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('aura_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // For demo purposes, we auto-login a default user if no login has run yet
      setUser(DEFAULT_USER);
      localStorage.setItem('aura_user', JSON.stringify(DEFAULT_USER));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, _password: string) => {
    setLoading(true);
    // Simulate login
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (email.includes('admin')) {
          const adminUser: UserProfile = {
            ...DEFAULT_USER,
            email,
            name: 'System Admin',
            role: 'admin',
            uid: 'admin_001'
          };
          setUser(adminUser);
          localStorage.setItem('aura_user', JSON.stringify(adminUser));
          resolve();
        } else {
          const loggedUser: UserProfile = {
            ...DEFAULT_USER,
            email,
            name: email.split('@')[0].toUpperCase(),
            isVerified: true
          };
          setUser(loggedUser);
          localStorage.setItem('aura_user', JSON.stringify(loggedUser));
          resolve();
        }
        setLoading(false);
      }, 800);
    });
  };

  const register = async (profile: any) => {
    setLoading(true);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const newUser: UserProfile = {
          uid: 'user_' + Math.random().toString(36).substr(2, 9),
          name: profile.name,
          email: profile.email,
          college: profile.college,
          branch: profile.branch,
          year: profile.year,
          dreamCompany: profile.dreamCompany,
          placementReadinessScore: 45, // start base
          codingStreak: 0,
          resumeScore: 0,
          mockScore: 0,
          aptitudeAccuracy: 0,
          skills: [],
          badges: [],
          certificates: [],
          socialLinks: { github: '', linkedin: '', portfolio: '' },
          role: 'student',
          isVerified: false // Needs OTP validation
        };
        setUser(newUser);
        localStorage.setItem('aura_user', JSON.stringify(newUser));
        setLoading(false);
        resolve();
      }, 1000);
    });
  };

  const googleLogin = async () => {
    setLoading(true);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const googleUser: UserProfile = {
          ...DEFAULT_USER,
          name: 'Google User',
          email: 'google.user@gmail.com',
          isVerified: true
        };
        setUser(googleUser);
        localStorage.setItem('aura_user', JSON.stringify(googleUser));
        setLoading(false);
        resolve();
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('aura_user');
  };

  const verifyOTP = async (code: string) => {
    return new Promise<boolean>((resolve) => {
      setTimeout(() => {
        if (code === '123456' || code === '1234') { // Mock OTP Code
          if (user) {
            const verified = { ...user, isVerified: true };
            setUser(verified);
            localStorage.setItem('aura_user', JSON.stringify(verified));
          }
          resolve(true);
        } else {
          resolve(false);
        }
      }, 600);
    });
  };

  const resendOTP = async () => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, 500);
    });
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...updates };
      setUser(updated);
      localStorage.setItem('aura_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, verifyOTP, resendOTP, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
