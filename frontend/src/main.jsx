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
    id: 'team',
    type: 'group',
    title: 'Команда диплома',
    subtitle: 'Групповой чат',
    initials: 'КД',
    accent: '#4f46e5',
    online: true,
    unread: 4,
    time: '14:26',
    typing: 'Амина печатает...',
    members: ['Вы', 'Амина', 'Руслан', 'Илья'],
    last: 'Фронт выглядит серьезно, можно показывать на защите.',
    messages: [
      { id: 1, from: 'Амина', role: 'Преподаватель', text: 'Не забудь показать архитектуру: React отдельно, Go отдельно, связь через REST и WebSocket.', time: '13:54', mine: false, status: 'read' },
      { id: 2, from: 'Вы', text: 'Да, сделаю демо без backend, но с интерфейсом под будущие события.', time: '13:57', mine: true, status: 'read' },
      { id: 3, from: 'Руслан', text: 'Можно добавить статусы online, поиск и список диалогов. Это сразу делает проект похожим на настоящий продукт.', time: '14:08', mine: false, status: 'read' },
      { id: 4, from: 'Вы', text: 'Добавил еще панель безопасности, настройки уведомлений и быстрые действия.', time: '14:15', mine: true, status: 'sent' },
      { id: 5, from: 'Илья', text: 'Фронт выглядит серьезно, можно показывать на защите.', time: '14:26', mine: false, status: 'read', attachment: 'Макет главного экрана.png' }
    ]
  },
  {
    id: 'amina',
    type: 'private',
    title: 'Амина Нуриева',
    subtitle: 'на связи',
    initials: 'АН',
    accent: '#0ea5e9',
    online: true,
    unread: 1,
    time: '13:42',
    typing: '',
    members: ['Вы', 'Амина'],
    last: 'Покажи, как пользователь отправляет сообщение.',
    messages: [
      { id: 1, from: 'Амина', text: 'Главное, чтобы интерфейс не выглядел как учебный шаблон.', time: '13:38', mine: false, status: 'read' },
      { id: 2, from: 'Вы', text: 'Сделаем с аккуратной навигацией и живыми состояниями.', time: '13:40', mine: true, status: 'read' },
      { id: 3, from: 'Амина', text: 'Покажи, как пользователь отправляет сообщение.', time: '13:42', mine: false, status: 'read' }
    ]
  },
  {
    id: 'backend',
    type: 'group',
    title: 'Go backend',
    subtitle: 'интеграция API',
    initials: 'GO',
    accent: '#10b981',
    online: false,
    unread: 0,
    time: '12:10',
    typing: '',
    members: ['Вы', 'Backend service'],
    last: 'Позже заменим mockStore на реальные endpoints.',
    messages: [
      { id: 1, from: 'Backend service', text: 'Контракты можно держать простыми: /auth/login, /chats, /messages, /ws.', time: '12:03', mine: false, status: 'read' },
      { id: 2, from: 'Вы', text: 'Позже заменим mockStore на реальные endpoints.', time: '12:10', mine: true, status: 'sent' }
    ]
  },
  {
    id: 'design',
    type: 'private',
    title: 'Лиза UX',
    subtitle: 'была 8 мин назад',
    initials: 'ЛХ',
    accent: '#f97316',
    online: false,
    unread: 0,
    time: '11:48',
    typing: '',
    members: ['Вы', 'Лиза'],
    last: 'Сделала цветовую систему спокойнее и контрастнее.',
    messages: [
      { id: 1, from: 'Лиза', text: 'Сделала цветовую систему спокойнее и контрастнее.', time: '11:48', mine: false, status: 'read' }
    ]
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

function App() {
  const [view, setView] = React.useState('auth');
  const [authMode, setAuthMode] = React.useState('login');
  const [activeId, setActiveId] = React.useState(conversations[0].id);
  const [query, setQuery] = React.useState('');
  const [draft, setDraft] = React.useState('');
  const [allChats, setAllChats] = React.useState(conversations);
  const [theme, setTheme] = React.useState('dark');
  const [sound, setSound] = React.useState(true);
  const [privacy, setPrivacy] = React.useState(true);
  const [mobileChatOpen, setMobileChatOpen] = React.useState(false);

  const activeChat = allChats.find((chat) => chat.id === activeId) || allChats[0];
  const filteredChats = allChats.filter((chat) => {
    const search = `${chat.title} ${chat.subtitle} ${chat.last}`.toLowerCase();
    return search.includes(query.toLowerCase());
  });

  const sendMessage = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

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
                {
                  id: Date.now(),
                  from: 'Вы',
                  text,
                  time: new Intl.DateTimeFormat('ru-RU', {
                    hour: '2-digit',
                    minute: '2-digit'
                  }).format(new Date()),
                  mine: true,
                  status: 'sent'
                }
              ]
            }
          : chat
      )
    );
    setDraft('');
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
            onSubmit={(event) => {
              event.preventDefault();
              setView('messenger');
            }}
          >
            {authMode === 'register' && (
              <label>
                Имя
                <input type="text" placeholder="Ахтам" defaultValue="Ахтам" />
              </label>
            )}
            <label>
              Email
              <input type="email" placeholder="ahtam@example.com" defaultValue="ahtam@example.com" />
            </label>
            <label>
              Пароль
              <input type="password" placeholder="••••••••" defaultValue="messenger" />
            </label>
            <button className="primary-action" type="submit">
              <LogIn size={18} />
              {authMode === 'login' ? 'Войти в мессенджер' : 'Зарегистрироваться'}
            </button>
          </form>

          <div className="auth-note">
            <ShieldCheck size={18} />
            <span>Демо без backend: данные хранятся в состоянии React.</span>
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
            <span>WebSocket ready</span>
          </div>
          <strong>24ms</strong>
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
          {activeChat.messages.map((message) => (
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
          ))}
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
