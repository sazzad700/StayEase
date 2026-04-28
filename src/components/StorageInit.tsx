'use client';
import { useEffect } from 'react';
import { initializeStorage } from '@/lib/initStorage';

export default function StorageInit() {
  useEffect(() => {
    initializeStorage();
  }, []);

  return null;
}
