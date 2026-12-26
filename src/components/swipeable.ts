import { SWIPE } from '../config/rules';

interface SwipeActions {
  onRight: () => void;
  onLeft: () => void;
}

/** Lets `card` be dragged sideways; `item` behind it shows what letting go will do. */
export function swipeable(
  item: HTMLElement,
  card: HTMLElement,
  { onRight, onLeft }: SwipeActions,
): void {
  let start: { x: number; y: number } | null = null;
  let distance = 0;
  let dragging = false;

  const reset = () => {
    start = null;
    dragging = false;
    distance = 0;
    card.style.transform = '';
    item.className = '';
  };

  card.addEventListener('pointerdown', (event) => {
    if (!(event.target as Element).closest('button')) {
      start = { x: event.clientX, y: event.clientY };
    }
  });
  card.addEventListener('pointermove', (event) => {
    if (!start) return;
    const movement = event.clientX - start.x;
    if (!dragging) {
      if (Math.abs(movement) < SWIPE.startPx) return;
      // Mostly vertical: the player is scrolling the list.
      if (Math.abs(movement) < Math.abs(event.clientY - start.y)) return reset();
      dragging = true;
      card.setPointerCapture(event.pointerId);
    }
    distance = movement;
    card.style.transform = `translateX(${distance}px)`;
    item.className = distance > 0 ? 'delete-swipe' : 'edit-swipe';
  });
  card.addEventListener('pointerup', () => {
    const movement = distance;
    reset();
    if (movement > SWIPE.triggerPx) onRight();
    else if (movement < -SWIPE.triggerPx) onLeft();
  });
  card.addEventListener('pointercancel', reset);
}
