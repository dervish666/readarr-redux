import React, { act } from 'react';
import { expect, it, vi } from 'vitest';
import TableOptionsModal from 'Components/Table/TableOptions/TableOptionsModal';
import { mount } from './setup';

const columns = ['first', 'second', 'third'].map((name) => ({
  name,
  label: name,
  isVisible: true,
  isModifiable: true,
}));

const rowHeight = 30;

const mountModal = async () => {
  const portal = document.createElement('div');
  portal.id = 'portal-root';
  document.body.appendChild(portal);
  const onTableOptionChange = vi.fn();
  await mount(
    <TableOptionsModal
      isOpen={true}
      columns={columns}
      canModifyColumns={true}
      onTableOptionChange={onTableOptionChange}
      onModalClose={vi.fn()}
    />
  );
  const rows = Array.from(portal.querySelectorAll<HTMLElement>('[class*="columnDragSource"]'));
  // jsdom has no layout, so stack the rows by hand.
  rows.forEach((row, index) => {
    row.getBoundingClientRect = () => new DOMRect(0, index * rowHeight, 100, rowHeight);
  });
  const rowsAt = (y: number) => rows.filter((_row, index) => index === Math.floor(y / rowHeight));
  document.elementsFromPoint = (_x, y) => rowsAt(y);
  document.elementFromPoint = (_x, y) => rowsAt(y)[0] ?? null;
  const handles = rows.map((row) => row.querySelector<HTMLElement>('[class*="dragHandle"]')!);
  return { rows, handles, onTableOptionChange };
};

interface PointerProps {
  clientX?: number;
  clientY?: number;
  dataTransfer?: object;
  touches?: object[];
  targetTouches?: object[];
}

// jsdom has no DragEvent or Touch. This keeps the pointer data when MultiBackend
// replays the first touch with `new event.constructor(event.type, event)`.
class PointerDataEvent extends Event {
  constructor(type: string, init: EventInit & PointerProps) {
    super(type, init);
    const { clientX, clientY, dataTransfer, touches, targetTouches } = init;
    Object.assign(this, { clientX, clientY, dataTransfer, touches, targetTouches });
  }
}

const fire = async (target: EventTarget, type: string, props: PointerProps) => {
  const event = new PointerDataEvent(type, { bubbles: true, cancelable: true, ...props });
  await act(async () => {
    target.dispatchEvent(event);
    // The HTML5 backend publishes the drag source on a timer.
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
};

const expectFirstMovedLast = (onTableOptionChange: ReturnType<typeof vi.fn>) => {
  expect(onTableOptionChange).toHaveBeenCalledTimes(1);
  const [{ columns: moved }] = onTableOptionChange.mock.calls[0];
  expect(moved.map(({ name }: { name: string }) => name)).toEqual(['second', 'third', 'first']);
};

it('reorders columns with HTML5 drag events', async () => {
  const { rows, handles, onTableOptionChange } = await mountModal();
  const dataTransfer = { setData: vi.fn(), setDragImage: vi.fn(), types: [], files: [], items: [] };
  const over = { clientX: 5, clientY: 85, dataTransfer };
  await fire(handles[0], 'dragstart', { clientX: 5, clientY: 15, dataTransfer });
  await fire(rows[2], 'dragenter', over);
  await fire(rows[2], 'dragover', over);
  await fire(rows[2], 'drop', over);
  await fire(handles[0], 'dragend', over);
  expectFirstMovedLast(onTableOptionChange);
});

it('switches to the touch backend on the first touch', async () => {
  const { handles, onTableOptionChange } = await mountModal();
  const touchAt = (clientY: number) => {
    const touches = [{ clientX: 5, clientY }];
    return { touches, targetTouches: touches };
  };
  await fire(handles[0], 'touchstart', touchAt(15));
  await fire(handles[0], 'touchmove', touchAt(20));
  await fire(handles[0], 'touchmove', touchAt(85));
  // The touch backend applies a hover one move late.
  await fire(handles[0], 'touchmove', touchAt(86));
  await fire(handles[0], 'touchend', { touches: [], targetTouches: [] });
  expectFirstMovedLast(onTableOptionChange);
});
