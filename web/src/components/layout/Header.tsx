import {
  Plus,
  Settings,
  Search,
  ListOrdered,
  Archive,
  Inbox,
  Sun,
  Moon,
  FileText,
  Users,
  Workflow,
  Activity,
  GitBranch,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CreateTaskDialog } from '@/components/task/CreateTaskDialog';
import { SettingsDialog } from '@/components/settings/SettingsDialog';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { SquadChatPanel } from '@/components/chat/SquadChatPanel';
import { SearchDialog } from '@/components/search';
import { WebSocketIndicator } from '@/components/shared/WebSocketIndicator';
import { useState, useCallback } from 'react';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useView } from '@/contexts/ViewContext';
import { useBacklogCount } from '@/hooks/useBacklog';
import { useTheme } from '@/hooks/useTheme';
import { Badge } from '@/components/ui/badge';

export function Header() {
  const [createOpen, setCreateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<string | undefined>();
  const [searchOpen, setSearchOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [squadChatOpen, setSquadChatOpen] = useState(false);
  const { setOpenCreateDialog, setOpenChatPanel } = useKeyboard();
  const { view, setView, navigateToTask } = useView();
  const { data: backlogCount = 0 } = useBacklogCount();
  const { theme, setTheme } = useTheme();

  const openSecuritySettings = useCallback(() => {
    setSettingsTab('security');
    setSettingsOpen(true);
  }, []);

  setOpenCreateDialog(() => setCreateOpen(true));
  setOpenChatPanel(() => setChatOpen(true));

  const navItem = (
    label: string,
    icon: React.ReactNode,
    active: boolean,
    onClick: () => void
  ) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
        active
          ? 'bg-[#F4F4F6] text-[#1A1A1A]'
          : 'text-[#6B7280] hover:bg-[#F4F4F6] hover:text-[#1A1A1A]'
      }`}
    >
      <span className="w-5 h-5 rounded-md bg-[#F4F4F6] border border-[#EBEBEB] flex items-center justify-center flex-shrink-0">
        {icon}
      </span>
      {label}
    </button>
  );

  return (
    <header
      className="sticky top-0 left-0 h-screen w-[200px] flex-shrink-0 bg-white border-r border-[#EBEBEB] flex flex-col z-50"
      role="banner"
    >
      {/* Пользователь */}
      <div className="p-4 border-b border-[#EBEBEB]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#E8333A] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            И
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#1A1A1A] truncate">Иван Иванов</div>
            <div className="text-xs text-[#9CA3AF] truncate">ivan@mail.com</div>
          </div>
        </div>
      </div>

      {/* Мотивация */}
      <div className="mx-3 mt-3 p-3 rounded-xl bg-[#F4F4F6] flex items-center gap-2 cursor-pointer hover:bg-[#EBEBEB] transition-colors">
        <span className="text-sm">⭐</span>
        <span className="text-xs font-medium text-[#1A1A1A] leading-tight">Мотивация от лидера</span>
      </div>

      {/* Основное */}
      <div className="px-4 mt-5 mb-1">
        <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-widest">Основное</span>
      </div>
      <nav aria-label="Основная навигация" className="px-2 space-y-0.5">
        {navItem('Главная', <span className="text-[10px]">⊞</span>, view === 'board', () => setView('board'))}
        {navItem(
          theme === 'light' ? 'Светлая тема' : 'Тёмная тема',
          theme === 'light' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />,
          false,
          () => setTheme(theme === 'dark' ? 'light' : 'dark')
        )}
        {navItem('Сообщения', <Users className="h-3 w-3" />, false, () => setSquadChatOpen(true))}
        {navItem('Настройки', <Settings className="h-3 w-3" />, false, () => setSettingsOpen(true))}
      </nav>

      {/* Дополнительно */}
      <div className="px-4 mt-5 mb-1">
        <span className="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-widest">Дополнительно</span>
      </div>
      <div className="px-2 space-y-0.5">
        {navItem('Язык', <span className="text-[10px]">🌐</span>, false, () => {})}
        {navItem('Справка', <span className="text-[10px]">?</span>, view === 'backlog', () => setView(view === 'backlog' ? 'board' : 'backlog'))}
        {navItem('Помощь', <span className="text-[10px]">○</span>, view === 'archive', () => setView(view === 'archive' ? 'board' : 'archive'))}
      </div>

      {/* Скрытые кнопки для сохранения функционала */}
      <div >
        <Button className='add_task_btn_kajsfdvhashg23874' onClick={() => setCreateOpen(true)}>
         <div>Создать задачу<span>+</span></div> 
        </Button>

        <WebSocketIndicator />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Низ */}
      <div className="p-4 border-t border-[#EBEBEB] flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-[#1A1A1A] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[10px] font-bold">МП</span>
        </div>
        <span className="text-xs font-semibold text-[#1A1A1A]">Московский Политех</span>
      </div>

      {/* Диалоги */}
      <CreateTaskDialog open={createOpen} onOpenChange={setCreateOpen} />
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={(open) => {
          setSettingsOpen(open);
          if (!open) setSettingsTab(undefined);
        }}
        defaultTab={settingsTab}
      />
      <ChatPanel open={chatOpen} onOpenChange={setChatOpen} />
      <SquadChatPanel open={squadChatOpen} onOpenChange={setSquadChatOpen} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} onTaskOpen={navigateToTask} />
    </header>
  );
}
