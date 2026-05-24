
'use client';

/**
 * Unified Firebase Entry Point
 * Exports both raw instances for services and hooks for components.
 */

export * from './config';
export * from './provider';
export * from './client-provider';
export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
