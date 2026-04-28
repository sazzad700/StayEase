import { isSeeded, seedProperties, seedReviews, getAllReviews } from './storage';
import { SEED_PROPERTIES, SEED_REVIEWS } from './seed';

export function initializeStorage(): void {
  if (typeof window === 'undefined') return;

  if (!isSeeded()) {
    seedProperties(SEED_PROPERTIES);
    seedReviews(SEED_REVIEWS);
    return;
  }

  // If already seeded but reviews are empty (e.g. cleared manually), re-seed reviews
  if (getAllReviews().length === 0) {
    seedReviews(SEED_REVIEWS);
  }
}
