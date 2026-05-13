import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff, Lock, Key, Check, Copy, Download } from 'lucide-react';

export function LoginScreen() {
  const { login, recover } = useAuth();
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Recovery mode state
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  
  // New recovery key display
  const [newRecoveryKey, setNewRecoveryKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const [savedConfirmed, setSavedConfirmed] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || isSubmitting) return;
    
    setIsSubmitting(true);
    setError(null);
    
    const result = await login(password, rememberMe);
    
    if (!result.success) {
      setError(result.error || 'Неверный пароль');
    }
    
    setIsSubmitting(false);
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryKey || !newPassword || newPassword !== confirmNewPassword || isSubmitting) return;
    
    setIsSubmitting(true);
    setError(null);
    
    const result = await recover(recoveryKey, newPassword);
    
    if (result.success && result.recoveryKey) {
      setNewRecoveryKey(result.recoveryKey);
    } else {
      setError(result.error || 'Восстановление не удалось');
    }
    
    setIsSubmitting(false);
  };

  const copyRecoveryKey = async () => {
    if (!newRecoveryKey) return;
    await navigator.clipboard.writeText(newRecoveryKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const downloadRecoveryKey = () => {
    if (!newRecoveryKey) return;
    const blob = new Blob(
      [`Veritas Kanban Recovery Key\n\nYour recovery key: ${newRecoveryKey}\n\nKeep this file safe! You will need it if you forget your password.\n\nGenerated: ${new Date().toISOString()}`],
      { type: 'text/plain' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'veritas-kanban-recovery-key.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Show new recovery key after successful password reset
  if (newRecoveryKey) {
    return (
      <div className="min-h-screen flex">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mb-4">
              <Key className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">Пароль успешно сброшен</h1>
            <p className="text-muted-foreground">
              Save your new recovery key - you'll need it if you forget your password again.
            </p>
          </div>

          <div className="bg-muted/50 border border-border rounded-lg p-4 space-y-3">
            <div className="font-mono text-xl text-center tracking-wider py-2">
              {newRecoveryKey}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={copyRecoveryKey}>
                {copiedKey ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copiedKey ? 'Скопировано!' : 'Копировать'}
              </Button>
              <Button variant="outline" className="flex-1" onClick={downloadRecoveryKey}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
            <Checkbox
              id="saved-confirm"
              checked={savedConfirmed}
              onCheckedChange={(checked) => setSavedConfirmed(!!checked)}
            />
            <Label htmlFor="saved-confirm" className="text-sm cursor-pointer">
              I have saved my recovery key in a safe place
            </Label>
          </div>

          <Button
            className="w-full"
            disabled={!savedConfirmed}
            onClick={() => window.location.reload()}
          >
            Continue to App
          </Button>
        </div>
      </div>
    );
  }

  // Recovery mode
  if (showRecovery) {
    const passwordsMatch = newPassword === confirmNewPassword;
    const isValid = recoveryKey && newPassword.length >= 8 && passwordsMatch;
    
    return (
      <div className="min-h-screen flex">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/10 text-amber-500 mb-4">
              <Key className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">Сбросить пароль</h1>
            <p className="text-muted-foreground">
              Enter your recovery key and a new password.
            </p>
          </div>

          <form onSubmit={handleRecover} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="recovery-key">Ключ восстановления</Label>
              <Input
                id="recovery-key"
                type="text"
                value={recoveryKey}
                onChange={(e) => setRecoveryKey(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="font-mono tracking-wider"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password">Новый пароль</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Новый пароль (от 8 символов)"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">Подтвердите новый пароль</Label>
              <Input
                id="confirm-new-password"
                type={showPassword ? 'text' : 'password'}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Подтвердите новый пароль"
              />
              {confirmNewPassword && !passwordsMatch && (
                <p className="text-xs text-destructive">Пароли не совпадают</p>
              )}
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={!isValid || isSubmitting}>
              {isSubmitting ? 'Сброс...' : 'Сбросить пароль'}
            </Button>

            <button
              type="button"
              onClick={() => {
                setShowRecovery(false);
                setError(null);
              }}
              className="w-full text-sm text-muted-foreground hover:text-foreground"
            >
              Back to login
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Login form
  return (
    <div className="min-h-screen flex bg-[#F0F0F0]">
      {/* Левая тёмная панель */}
      <div className="hidden lg:flex lg:w-[45%] items-center justify-center relative overflow-hidden">
        {/* Тёмный большой круг */}
        <div className="absolute left-[-10%] top-[10%] w-[85%] h-[80%] rounded-full bg-[#1A1A1A]" />
        {/* Серый большой круг */}
        <div className="absolute left-[15%] top-[35%] w-[75%] h-[70%] rounded-full bg-[#C8C8C8]" />
        {/* Точечный круг (орнамент) */}
        <div className="absolute left-[3%] top-[22%] z-10">
          <svg width="260" height="260" viewBox="0 0 260 260">
            {Array.from({length: 12}).map((_, ring) =>
              Array.from({length: Math.round((ring + 3) * 6)}).map((_, dot) => {
                const r = (ring + 2) * 11;
                const angle = (dot / Math.round((ring + 3) * 6)) * 2 * Math.PI;
                const x = 130 + r * Math.cos(angle);
                const y = 130 + r * Math.sin(angle);
                const opacity = Math.max(0.08, 0.9 - ring * 0.075);
                const size = Math.max(1.5, 4 - ring * 0.22);
                return <circle key={`${ring}-${dot}`} cx={x} cy={y} r={size} fill="white" opacity={opacity} />;
              })
            )}
          </svg>
        </div>
      </div>

      {/* Правая панель */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[#F0F0F0]">
        <div className="w-full max-w-[360px]">
          {/* Иконка пользователя над карточкой */}
          <div className="flex justify-center mb-[-28px] relative z-10">
            <div className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center border-4 border-[#F0F0F0]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#1A1A1A">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
              </svg>
            </div>
          </div>

          {/* Карточка */}
          <div className="bg-white rounded-2xl shadow-sm pt-12 pb-8 px-8">
            <h1 className="text-xl font-bold text-[#1A1A1A] mb-1">Добро пожаловать</h1>
            <p className="text-sm text-[#9CA3AF] mb-6">
              Введите пароль для доступа к Veritas Kanban.
            </p>

            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Пароль"
                  className="pl-9 pr-10 h-11 rounded-xl bg-[#F4F4F6] border-0 focus-visible:ring-1 focus-visible:ring-[#E8333A] text-[#1A1A1A] placeholder:text-[#9CA3AF]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#1A1A1A]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember-me"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(!!checked)}
                />
                <Label htmlFor="remember-me" className="text-sm cursor-pointer text-[#6B7280]">
                  Запомнить меня на 30 дней
                </Label>
              </div>

              {error && (
                <div className="p-3 bg-red-50 rounded-xl text-sm text-[#E8333A]">
                  {error}
                </div>
              )}

              <div className="flex justify-end pt-1">
                <Button
                  type="submit"
                  className="px-6 h-11 rounded-xl bg-[#E8333A] hover:bg-[#d02d33] text-white font-semibold"
                  disabled={!password || isSubmitting}
                >
                  {isSubmitting ? 'Вход...' : 'Продолжить'}
                </Button>
              </div>

              <button
                type="button"
                onClick={() => { setShowRecovery(true); setError(null); }}
                className="w-full text-sm text-[#E8333A] hover:underline text-center pt-1"
              >
                Забыли пароль?
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}