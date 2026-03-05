import React, { createContext, useContext, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  showToast: (t: { type: ToastType; message: string }) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const anim = useRef(new Animated.Value(0)).current;

  const showToast = ({ type, message }: { type: ToastType; message: string }) => {
    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const toast: Toast = { id, type, message };
    setToasts((cur) => [...cur, toast].slice(-3));

    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true }).start();

    setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
        setToasts((cur) => cur.filter((t) => t.id !== id));
      });
    }, 2400);
  };

  const value = useMemo(() => ({ showToast }), []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  const opacity = anim;

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View pointerEvents="none" style={styles.host}>
        {toasts.map((t) => (
          <Animated.View
            key={t.id}
            style={[
              styles.toast,
              t.type === 'success' && styles.toastSuccess,
              t.type === 'error' && styles.toastError,
              t.type === 'info' && styles.toastInfo,
              { transform: [{ translateY }], opacity },
            ]}>
            <ThemedText style={styles.toastText}>{t.message}</ThemedText>
          </Animated.View>
        ))}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    alignItems: 'center',
    gap: 8,
  },
  toast: {
    minWidth: 280,
    maxWidth: 520,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(15,23,42,0.92)',
  },
  toastSuccess: {
    borderColor: 'rgba(34,197,94,0.7)',
  },
  toastError: {
    borderColor: 'rgba(248,113,113,0.8)',
  },
  toastInfo: {
    borderColor: 'rgba(96,165,250,0.8)',
  },
  toastText: {
    fontSize: 13,
    color: '#e5e7eb',
    textAlign: 'center',
  },
});

