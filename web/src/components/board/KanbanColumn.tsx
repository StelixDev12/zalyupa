import { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { cn } from '@/lib/utils';
import { TaskCard } from '@/components/task/TaskCard';
import { isTaskBlocked, getTaskBlockers } from '@/hooks/useTasks';
import { useBulkTaskMetrics } from '@/hooks/useBulkTaskMetrics';
import { useBulkActions } from '@/hooks/useBulkActions';
import { useFeatureSettings } from '@/hooks/useFeatureSettings';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import type { Task, TaskStatus } from '@veritas-kanban/shared';

interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  allTasks: Task[];
  onTaskClick?: (task: Task) => void;
  selectedTaskId?: string | null;
  isDragActive?: boolean;
}

const columnUnderlineColors: Record<TaskStatus, string> = {
  todo: 'bg-[#E8333A]',
  'in-progress': 'bg-[#7B5EA7]',
  blocked: 'bg-[#E8333A]',
  done: 'bg-[#5B8AF0]',
  cancelled: 'bg-[#9CA3AF]',
};

export function KanbanColumn({
  id,
  title,
  tasks,
  allTasks,
  onTaskClick,
  selectedTaskId,
  isDragActive,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const { settings: featureSettings } = useFeatureSettings();
  const { isSelecting, selectedIds, toggleGroup } = useBulkActions();
  const showDoneMetrics = featureSettings.board.showDoneMetrics;

  const doneTaskIds = useMemo(() => {
    if (id !== 'done' || !showDoneMetrics) return [];
    return tasks.map((t) => t.id);
  }, [id, tasks, showDoneMetrics]);

  const { data: metricsMap } = useBulkTaskMetrics(doneTaskIds, id === 'done' && showDoneMetrics);

  const columnTaskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);
  const allColumnSelected =
    columnTaskIds.length > 0 && columnTaskIds.every((tid) => selectedIds.has(tid));
  const someColumnSelected =
    !allColumnSelected && columnTaskIds.some((tid) => selectedIds.has(tid));

  return (
    <div
      ref={setNodeRef}
      role="region"
      aria-labelledby={`column-heading-${id}`}
      aria-roledescription="kanban column"
      className={cn(
        'flex flex-col bg-transparent transition-all',
        isOver && 'ring-2 ring-[#E8333A]/20 rounded-2xl'
      )}
    >
      {/* Заголовок колонки */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <div className="flex items-center gap-2">
            {isSelecting && tasks.length > 0 && (
              <input
                type="checkbox"
                checked={allColumnSelected}
                ref={(el) => {
                  if (el) el.indeterminate = someColumnSelected;
                }}
                onChange={() => toggleGroup(columnTaskIds)}
                className="h-3.5 w-3.5 rounded border-muted-foreground/50 cursor-pointer accent-[#E8333A]"
                aria-label={`Выбрать все задачи ${title}`}
              />
            )}
            <div className="flex items-center gap-2">
              <div className={cn('w-2 h-2 rounded-full', columnUnderlineColors[id])} />
              <h2
                id={`column-heading-${id}`}
                className="text-sm font-semibold text-[#1A1A1A]"
              >
                {title}
              </h2>
            </div>
          </div>
          <span
            className="text-xs text-[#9CA3AF] bg-white border border-[#EBEBEB] px-2 py-0.5 rounded-full font-medium"
            aria-live="polite"
            aria-label={`${tasks.length} ${tasks.length === 1 ? 'задача' : 'tasks'}`}
          >
            {tasks.length}
          </span>
        </div>
        {/* Цветная линия под заголовком */}
        <div className={cn('h-[3px] w-full rounded-full', columnUnderlineColors[id])} />
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-3 min-h-[calc(100vh-220px)] overflow-y-auto">
          {tasks.length === 0 ? (
            <div
              className={cn(
                'flex items-center justify-center h-24 text-sm text-[#9CA3AF] rounded-2xl border-2 border-dashed border-[#EBEBEB]',
                isOver && 'border-[#E8333A]/40 bg-[#E8333A]/5'
              )}
            >
              {isOver ? 'Перетащите сюда' : 'Нет задач'}
            </div>
          ) : (
            tasks.map((task) => {
              const blocked = isTaskBlocked(task, allTasks);
              const blockers = blocked ? getTaskBlockers(task, allTasks) : [];
              const taskMetrics =
                id === 'done' && showDoneMetrics ? metricsMap?.get(task.id) : undefined;
              return (
                <ErrorBoundary key={task.id} level="widget">
                  <TaskCard
                    task={task}
                    onClick={() => onTaskClick?.(task)}
                    isSelected={task.id === selectedTaskId}
                    isBlocked={blocked}
                    blockerTitles={blockers.map((b) => b.title)}
                    cardMetrics={taskMetrics}
                    isDragActive={isDragActive}
                  />
                </ErrorBoundary>
              );
            })
          )}
        </div>
      </SortableContext>
    </div>
  );
}
