import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff, GripVertical, Pencil, Trash2 } from 'lucide-react';
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { CSS } from '@dnd-kit/utilities';
import ConfirmDialog from './ConfirmDialog';

/** How long a row must be held before it lifts (ms), and how far the pointer may wander meanwhile (px). */
const HOLD = { delay: 250, tolerance: 6 };

/**
 * The list shared by Services and Projects. Press and hold a row (mouse or
 * touch) and drag it to reorder — the new order is saved straight away. Rows
 * can also be shown/hidden, edited or deleted. Changes are applied
 * optimistically and rolled back if the server refuses.
 *
 * `rows` is what is displayed (possibly filtered); `allItems` is the full
 * ordered list. Reordering is only offered when the two are the same list.
 */
export default function SortableTable({ resource, rows, allItems, setItems, editPath, renderMain, renderExtra, canReorder = true, noun }) {
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  // a drag ends with a mouse-up on the row, which would otherwise count as a click and open the item
  const justDragged = useRef(false);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: HOLD }),
    useSensor(TouchSensor, { activationConstraint: HOLD }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const onDragStart = () => {
    justDragged.current = true;
    navigator.vibrate?.(12); // a small buzz on phones to confirm the row has lifted
  };

  const onDragEnd = async ({ active, over }) => {
    setTimeout(() => (justDragged.current = false), 0);
    if (!over || active.id === over.id) return;

    const prev = allItems;
    const from = prev.findIndex((i) => i._id === active.id);
    const to = prev.findIndex((i) => i._id === over.id);
    const next = arrayMove(prev, from, to);
    setItems(next);
    try {
      await resource.reorder(next.map((i) => i._id));
      toast.success('Order saved');
    } catch (err) {
      setItems(prev);
      toast.error(err.message);
    }
  };

  const togglePublished = async (item) => {
    const prev = allItems;
    setItems(prev.map((i) => (i._id === item._id ? { ...i, isPublished: !i.isPublished } : i)));
    try {
      await resource.toggle(item._id, { isPublished: !item.isPublished });
      toast.success(item.isPublished ? `Hidden from the website` : `Now live on the website`);
    } catch (err) {
      setItems(prev);
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await resource.remove(pendingDelete._id);
      setItems(allItems.filter((i) => i._id !== pendingDelete._id));
      toast.success(`${noun} deleted`);
      setPendingDelete(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      {canReorder && rows.length > 1 && (
        <p className="mb-2 flex items-center gap-1.5 text-xs text-ink-soft">
          <GripVertical className="size-3.5" /> Press and hold a row, then drag it to change the order.
        </p>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => setTimeout(() => (justDragged.current = false), 0)}
      >
        <SortableContext items={rows.map((r) => r._id)} strategy={verticalListSortingStrategy} disabled={!canReorder}>
          <ul className="card divide-y divide-line">
            {rows.map((item) => (
              <SortableRow
                key={item._id}
                item={item}
                canReorder={canReorder}
                justDragged={justDragged}
                editPath={editPath}
                renderMain={renderMain}
                renderExtra={renderExtra}
                onToggle={togglePublished}
                onDelete={setPendingDelete}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>

      <ConfirmDialog
        open={!!pendingDelete}
        title={`Delete this ${noun.toLowerCase()}?`}
        message={`"${pendingDelete?.title}" will be removed from the website, and its uploaded images deleted. This cannot be undone.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}

function SortableRow({ item, canReorder, justDragged, editPath, renderMain, renderExtra, onToggle, onDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item._id,
    disabled: !canReorder,
  });

  // the whole row responds to press-and-hold; the grip handle is the keyboard entry point
  const { onKeyDown, ...pointerListeners } = listeners || {};

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...(canReorder ? pointerListeners : {})}
      onClickCapture={(e) => {
        if (justDragged.current) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      className={`relative flex flex-wrap items-center gap-3 px-3 py-3 select-none first:rounded-t-2xl last:rounded-b-2xl sm:flex-nowrap sm:px-4 ${
        canReorder ? 'touch-manipulation [-webkit-touch-callout:none]' : ''
      } ${
        isDragging
          ? 'z-10 scale-[1.01] rounded-2xl bg-white shadow-2xl ring-2 shadow-ink/20 ring-brand-600'
          : item.isPublished
            ? 'bg-white'
            : 'bg-slate-50'
      }`}
    >
      {canReorder && (
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          onKeyDown={onKeyDown}
          aria-label={`Reorder ${item.title} — press Space, then use the arrow keys`}
          className={`icon-btn size-8 shrink-0 ${isDragging ? 'cursor-grabbing text-brand-600' : 'cursor-grab'}`}
        >
          <GripVertical className="size-4.5" />
        </button>
      )}

      {/* on phones the title takes the whole first line and the actions wrap below it */}
      <Link
        to={editPath(item)}
        draggable={false}
        className={`flex min-w-0 flex-1 items-center gap-3.5 sm:basis-0 [&_img]:pointer-events-none ${
          canReorder ? 'basis-[calc(100%-3rem)]' : 'basis-full'
        }`}
      >
        {renderMain(item)}
      </Link>

      <div className="ml-auto flex items-center gap-1">
        {renderExtra?.(item)}
        <button
          className={`btn py-1.5 text-xs ${item.isPublished ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-slate-200 text-ink-soft hover:bg-slate-300'}`}
          onClick={() => onToggle(item)}
          title={item.isPublished ? 'Visible on the website — click to hide' : 'Hidden — click to publish'}
        >
          {item.isPublished ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
          {item.isPublished ? 'Live' : 'Hidden'}
        </button>
        <Link to={editPath(item)} draggable={false} className="icon-btn" aria-label={`Edit ${item.title}`}>
          <Pencil className="size-4" />
        </Link>
        <button className="icon-btn hover:bg-red-50 hover:text-red-600" onClick={() => onDelete(item)} aria-label={`Delete ${item.title}`}>
          <Trash2 className="size-4" />
        </button>
      </div>
    </li>
  );
}
