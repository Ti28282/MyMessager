import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  Archive,
  Bell,
  Camera,
  Check,
  CheckCheck,
  ChevronLeft,
  CircleUserRound,
  FileText,
  Headphones,
  Image,
  LockKeyhole,
  LogIn,
  MessageCircle,
  Mic,
  Moon,
  MoreHorizontal,
  Paperclip,
  PencilLine,
  Phone,
  Plus,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  UsersRound,
  Video
} from 'lucide-react';
import './styles.css';

const conversations = [
  {
    id: 'general',
    type: 'group',
    title: 'Общий чат',
    subtitle: 'Все пользователи',
    initials: 'ОЧ',
    accent: '#4f46e5',
    online: true,
    unread: 0,
    time: '',
    typing: '',
    members: ['Все'],
    last: 'Пока сообщений нет',
    messages: []
  }
];

const quickActions = [
  { label: 'Фото', icon: Image },
  { label: 'Файл', icon: FileText },
  { label: 'Звонок', icon: Phone }
];

const navItems = [
  { label: 'Чаты', icon: MessageCircle, active: true },
  { label: 'Контакты', icon: UsersRound },
  { label: 'Архив', icon: Archive },
  { label: 'Настройки', icon: Settings }
];

const API_BASE_URL = import.meta.env.VITE_API_URL || '/v1';

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }

  return data;
}

function formatMessageTime(value) {
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function toChatMessage(message, currentLogin) {
  return {
    id: message.id,
    from: message.sender_login === currentLogin ? 'Вы' : message.sender_login,
    text: message.text,
    time: formatMessageTime(message.created_at),
    mine: message.sender_login === currentLogin,
    status: 'read'
  };
}

function App() {
  const [view, setView] = React.useState('auth');
  const [authMode, setAuthMode] = React.useState('login');
  const [login, setLogin] = React.useState('ahtam');
  const [password, setPassword] = React.useState('messenger1');
  const [authError, setAuthError] = React.useState('');
  const [authLoading, setAuthLoading] = React.useState(false);
  const [currentUser, setCurrentUser] = React.useState(null);
  const [apiNotice, setApiNotice] = React.useState('PostgreSQL auth + Cassandra messages');
  const [activeId, setActiveId] = React.useState(conversations[0].id);
  const [query, setQuery] = React.useState('');
  const [draft, setDraft] = React.useState('');
  const [allChats, setAllChats] = React.useState(conversations);
  const [theme, setTheme] = React.useState('dark');
  const [sound, setSound] = React.useState(true);
  const [privacy, setPrivacy] = React.useState(true);
  const [mobileChatOpen, setMobileChatOpen] = React.useState(false);
  const messageEndRef = React.useRef(null);

  const activeChat = allChats.find((chat) => chat.id === activeId) || allChats[0];
  const filteredChats = allChats.filter((chat) => {
    const search = `${chat.title} ${chat.subtitle} ${chat.last}`.toLowerCase();
    return search.includes(query.toLowerCase());
  });

  React.useEffect(() => {
    if (view !== 'messenger' || !currentUser) return;

    let cancelled = false;
    const loadMessages = () => {
      apiRequest(`/conversations/${activeId}/messages`)
        .then((data) => {
          if (cancelled) return;

          const messages = Array.isArray(data.messages) ? data.messages : [];

          setAllChats((current) =>
            current.map((chat) => {
              if (chat.id !== activeId) return chat;

              const serverMessages = messages.map((message) => toChatMessage(message, currentUser.login));
              const pendingMessages = chat.messages.filter((message) => String(message.id).startsWith('local-'));
              const visibleMessages = [...serverMessages, ...pendingMessages];

              return {
                ...chat,
                last: visibleMessages.at(-1)?.text || 'Пока сообщений нет',
                time: visibleMessages.at(-1)?.time || '',
                messages: visibleMessages
              };
            })
          );
          setApiNotice(messages.length > 0 ? 'Сообщения загружены из Cassandra' : 'Общий чат пуст');
        })
        .catch(() => setApiNotice('Cassandra недоступна, показываю локальный чат'));
    };

    loadMessages();
    const intervalId = window.setInterval(loadMessages, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [activeId, currentUser, view]);

  React.useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeChat.messages.length]);

  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const data = await apiRequest(authMode === 'login' ? '/login' : '/register', {
        method: 'POST',
        body: JSON.stringify({ login, password })
      });
      setCurrentUser(data.user);
      setView('messenger');
      setApiNotice('Backend подключен');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const localId = `local-${Date.now()}`;
    const localMessage = {
      id: localId,
      from: 'Вы',
      text,
      time: formatMessageTime(new Date()),
      mine: true,
      status: 'sent'
    };

    setAllChats((current) =>
      current.map((chat) =>
        chat.id === activeId
          ? {
              ...chat,
              last: text,
              time: 'сейчас',
              unread: 0,
              messages: [
                ...chat.messages,
                localMessage
              ]
            }
          : chat
      )
    );
    setDraft('');

    try {
      const savedMessage = await apiRequest(`/conversations/${activeId}/messages`, {
        method: 'POST',
        headers: {
          'X-User-Login': currentUser?.login || login
        },
        body: JSON.stringify({ text })
      });
      const confirmedMessage = toChatMessage(savedMessage, currentUser?.login || login);
      setAllChats((current) =>
        current.map((chat) =>
          chat.id === activeId
            ? {
                ...chat,
                messages: chat.messages.map((message) => (message.id === localId ? confirmedMessage : message))
              }
            : chat
        )
      );
      setApiNotice('Сообщение сохранено в Cassandra');
    } catch {
      setApiNotice('Не удалось сохранить сообщение в Cassandra');
    }
  };

  if (view === 'auth') {
    return (
      <main className="auth-shell">
        <section className="auth-showcase" aria-label="Возможности мессенджера">
          <div className="brand-mark">
            <MessageCircle size={28} />
            <span>Ahtam Messenger</span>
          </div>
          <div className="showcase-copy">
            <span className="eyebrow">Instant messaging platform</span>
            <h1>Мессенджер для быстрых, защищенных и красивых диалогов.</h1>
            <p>
              Демо-интерфейс уже показывает реальные сценарии: чаты, группы, статусы,
              поиск, настройки приватности и подготовку к WebSocket на Go.
            </p>
          </div>
          <div className="floating-chat">
            <div className="mini-chat-header">
              <Avatar initials="AM" accent="#4f46e5" online />
              <div>
                <strong>Live demo</strong>
                <span>typing encrypted message...</span>
              </div>
            </div>
            <div className="mini-bubble">Привет! Сообщение доставлено мгновенно.</div>
            <div className="mini-bubble mine">Backend на Go подключим следующим шагом.</div>
          </div>
        </section>

        <section className="auth-card">
          <div className="mode-switch" role="tablist" aria-label="Режим авторизации">
            <button className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>
              Вход
            </button>
            <button className={authMode === 'register' ? 'active' : ''} onClick={() => setAuthMode('register')}>
              Регистрация
            </button>
          </div>

          <div className="auth-heading">
            <h2>{authMode === 'login' ? 'С возвращением' : 'Создать аккаунт'}</h2>
            <p>{authMode === 'login' ? 'Войдите в демо-аккаунт и откройте рабочие чаты.' : 'Заполните профиль для будущей интеграции с Go API.'}</p>
          </div>

          <form
            className="auth-form"
            onSubmit={submitAuth}
          >
            <label>
              {authMode === 'register' ? 'Имя пользователя' : 'Логин'}
              <input type="text" placeholder="ahtam" value={login} onChange={(event) => setLogin(event.target.value)} />
            </label>
            <label>
              Пароль
              <input type="password" placeholder="••••••••" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            {authError && <p className="form-error">{authError}</p>}
            <button className="primary-action" type="submit" disabled={authLoading}>
              <LogIn size={18} />
              {authLoading ? 'Подключаюсь...' : authMode === 'login' ? 'Войти в мессенджер' : 'Зарегистрироваться'}
            </button>
          </form>

          <div className="auth-note">
            <ShieldCheck size={18} />
            <span>Go API: PostgreSQL для аккаунтов, Cassandra для сообщений.</span>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={`app-shell ${theme}`}>
      <aside className="rail" aria-label="Главная навигация">
        <div className="logo-tile">
          <MessageCircle size={24} />
        </div>
        <nav>
          {navItems.map((item) => (
            <button className={item.active ? 'active' : ''} key={item.label} title={item.label}>
              <item.icon size={22} />
            </button>
          ))}
        </nav>
        <button className="avatar-button" title="Профиль">
          <CircleUserRound size={24} />
        </button>
      </aside>

      <section className={`chat-list ${mobileChatOpen ? 'hidden-mobile' : ''}`}>
        <header className="panel-header">
          <div>
            <span className="eyebrow">Workspace</span>
            <h2>Сообщения</h2>
          </div>
          <button className="icon-button" title="Новый чат">
            <Plus size={20} />
          </button>
        </header>

        <label className="search-box">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Поиск по чатам" />
        </label>

        <div className="status-strip">
          <div>
            <Sparkles size={18} />
            <span>{apiNotice}</span>
          </div>
          <strong>{currentUser?.login || 'guest'}</strong>
        </div>

        <div className="conversation-list">
          {filteredChats.map((chat) => (
            <button
              className={`conversation ${chat.id === activeId ? 'active' : ''}`}
              key={chat.id}
              onClick={() => {
                setActiveId(chat.id);
                setMobileChatOpen(true);
              }}
            >
              <Avatar initials={chat.initials} accent={chat.accent} online={chat.online} />
              <span className="conversation-main">
                <span className="conversation-top">
                  <strong>{chat.title}</strong>
                  <small>{chat.time}</small>
                </span>
                <span className="conversation-bottom">
                  <span>{chat.typing || chat.last}</span>
                  {chat.unread > 0 && <em>{chat.unread}</em>}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className={`chat-window ${mobileChatOpen ? 'open-mobile' : ''}`} aria-label="Активный чат">
        <header className="chat-header">
          <button className="icon-button mobile-back" onClick={() => setMobileChatOpen(false)} title="Назад">
            <ChevronLeft size={22} />
          </button>
          <Avatar initials={activeChat.initials} accent={activeChat.accent} online={activeChat.online} />
          <div className="chat-title">
            <h1>{activeChat.title}</h1>
            <span>{activeChat.typing || `${activeChat.members.length} участника • ${activeChat.online ? 'online' : activeChat.subtitle}`}</span>
          </div>
          <div className="chat-actions">
            <button className="icon-button" title="Аудиозвонок">
              <Phone size={20} />
            </button>
            <button className="icon-button" title="Видеозвонок">
              <Video size={20} />
            </button>
            <button className="icon-button" title="Дополнительно">
              <MoreHorizontal size={20} />
            </button>
          </div>
        </header>

        <div className="message-area">
          <div className="day-chip">Сегодня</div>
          {activeChat.messages.length === 0 ? (
            <div className="empty-chat">
              <MessageCircle size={28} />
              <strong>Сообщений пока нет</strong>
              <span>Напишите первое сообщение в общий чат.</span>
            </div>
          ) : (
            activeChat.messages.map((message) => (
              <article className={`message ${message.mine ? 'mine' : ''}`} key={message.id}>
                {!message.mine && <span className="message-author">{message.from}</span>}
                <p>{message.text}</p>
                {message.attachment && (
                  <button className="attachment">
                    <Image size={17} />
                    {message.attachment}
                  </button>
                )}
                <span className="message-meta">
                  {message.time}
                  {message.mine && (message.status === 'read' ? <CheckCheck size={15} /> : <Check size={15} />)}
                </span>
              </article>
            ))
          )}
          <div ref={messageEndRef} />
        </div>

        <div className="quick-actions">
          {quickActions.map((action) => (
            <button key={action.label}>
              <action.icon size={17} />
              {action.label}
            </button>
          ))}
        </div>

        <form className="composer" onSubmit={sendMessage}>
          <button type="button" className="icon-button" title="Прикрепить файл">
            <Paperclip size={21} />
          </button>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Напишите сообщение..." />
          <button type="button" className="icon-button" title="Голосовое сообщение">
            <Mic size={21} />
          </button>
          <button className="send-button" type="submit" title="Отправить">
            <Send size={20} />
          </button>
        </form>
      </section>

      <aside className="details-panel">
        <section className="profile-card">
          <Avatar initials={activeChat.initials} accent={activeChat.accent} online={activeChat.online} large />
          <h2>{activeChat.title}</h2>
          <p>{activeChat.subtitle}</p>
          <div className="profile-actions">
            <button title="Редактировать">
              <PencilLine size={18} />
            </button>
            <button title="Избранное">
              <Star size={18} />
            </button>
            <button title="Медиа">
              <Camera size={18} />
            </button>
          </div>
        </section>

        <section className="settings-card">
          <h3>Настройки</h3>
          <Toggle label="Звук уведомлений" checked={sound} onChange={() => setSound((value) => !value)} icon={Bell} />
          <Toggle label="Приватный режим" checked={privacy} onChange={() => setPrivacy((value) => !value)} icon={LockKeyhole} />
          <button className="theme-toggle" onClick={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
          </button>
        </section>

        <section className="stats-card">
          <h3>Состояние</h3>
          <div className="metric">
            <span>Доставка</span>
            <strong>99.9%</strong>
          </div>
          <div className="metric">
            <span>Шифрование</span>
            <strong>AES-ready</strong>
          </div>
          <div className="metric">
            <span>Поддержка</span>
            <strong>
              <Headphones size={16} />
              online
            </strong>
          </div>
        </section>
      </aside>
    </main>
  );
}

function Avatar({ initials, accent, online, large = false }) {
  return (
    <span className={`avatar ${large ? 'large' : ''}`} style={{ '--accent': accent }}>
      {initials}
      {online && <i />}
    </span>
  );
}

function Toggle({ label, checked, onChange, icon: Icon }) {
  return (
    <label className="toggle-row">
      <span>
        <Icon size={18} />
        {label}
      </span>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <b />
    </label>
  );
}

createRoot(document.getElementById('root')).render(<App />);
