'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { analyticsAPI, ChatMessage, ChatSummary } from '@/analytics-api';
import {
  Bot,
  Check,
  CheckCheck,
  MessageCircle,
  Search,
  Send,
  Smile,
  Users,
} from 'lucide-react';

export default function ConversasPage() {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [chatsLoading, setChatsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Carrega lista de chats
  useEffect(() => {
    let cancelled = false;
    setChatsLoading(true);
    analyticsAPI
      .getChats()
      .then((c) => {
        if (cancelled) return;
        setChats(c);
        if (c.length && !activeId) setActiveId(c[0].chat_id);
      })
      .finally(() => !cancelled && setChatsLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Carrega mensagens quando o chat ativo muda + polling a cada 5s
  // pra trazer mensagens novas que chegarem no grupo enquanto a página
  // estiver aberta.
  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;

    async function tick(initial: boolean) {
      if (initial) setMsgLoading(true);
      try {
        const m = await analyticsAPI.getChatMessages(activeId!);
        if (cancelled) return;
        // Mantém mensagens otimistas (pending) que ainda não voltaram do
        // backend, evitando flicker.
        setMessages((prev) => {
          const pending = prev.filter((p) => p.pending);
          return [...m, ...pending];
        });
      } catch {
        /* ignora — UI mantém o que tinha */
      } finally {
        if (initial && !cancelled) setMsgLoading(false);
      }
    }

    tick(true);
    const id = setInterval(() => tick(false), 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [activeId]);

  // Auto-scroll ao fim quando mensagens mudam
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeId]);

  const filteredChats = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.cinema_name.toLowerCase().includes(q) ||
        c.chat_id.includes(q) ||
        (c.city ?? '').toLowerCase().includes(q),
    );
  }, [chats, search]);

  const activeChat = chats.find((c) => c.chat_id === activeId) ?? null;

  async function send() {
    const text = draft.trim();
    if (!text || !activeId || sending) return;
    setSending(true);
    setSendError(null);

    // Mensagem otimista
    const tempId = 'pending-' + Math.random().toString(36).slice(2, 8);
    const optimistic: ChatMessage = {
      id: tempId,
      chat_id: activeId,
      text,
      timestamp: new Date().toISOString(),
      sender_handle: '@cine.bot',
      sender_name: 'CineBot',
      is_bot: true,
      pending: true,
    };
    setMessages((prev) => [...prev, optimistic]);
    setDraft('');

    try {
      const real = await analyticsAPI.sendBotMessage(activeId, text);
      // Remove a otimista; adiciona a real só se o polling ainda não trouxe.
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.id !== tempId);
        const realIdStr = String(real.id);
        if (filtered.some((m) => String(m.id) === realIdStr)) return filtered;
        return [...filtered, real];
      });
      setChats((prev) =>
        prev.map((c) =>
          c.chat_id === activeId
            ? { ...c, last_message: text, last_ts: real.timestamp, last_sender: '@cine.bot' }
            : c,
        ),
      );
    } catch (err) {
      // Tira a otimista da thread e mostra o erro
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setDraft(text); // devolve o texto pro composer pra usuário não perder
      setSendError(err instanceof Error ? err.message : 'falha ao enviar');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
              Conversas
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Grupos do Telegram que o bot participa. Mensagens em tempo real, com possibilidade de
              responder pelo bot.
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Bot online
          </span>
        </div>

        <div className="glass rounded-2xl border border-white/20 dark:border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr] h-[calc(100vh-220px)] min-h-[560px]">
          {/* Lista de chats */}
          <aside className="border-r border-white/10 flex flex-col min-h-0 bg-white/30 dark:bg-slate-900/40">
            <div className="p-3 border-b border-white/10">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="search"
                  placeholder="Buscar grupo"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/60 dark:bg-slate-800/60 border border-gray-300/60 dark:border-gray-600/60 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <ul className="flex-1 overflow-y-auto">
              {chatsLoading && (
                <li className="p-6 text-center text-sm text-gray-400">Carregando…</li>
              )}
              {!chatsLoading && filteredChats.length === 0 && (
                <li className="p-6 text-center text-sm text-gray-400">Nenhum chat encontrado.</li>
              )}
              {!chatsLoading &&
                filteredChats.map((c) => {
                  const active = c.chat_id === activeId;
                  return (
                    <li key={c.chat_id}>
                      <button
                        onClick={() => setActiveId(c.chat_id)}
                        className={`w-full text-left px-3 py-3 flex items-start gap-3 border-b border-white/5 transition-colors ${
                          active
                            ? 'bg-gradient-to-r from-blue-500/15 to-purple-500/15'
                            : 'hover:bg-white/40 dark:hover:bg-white/5'
                        }`}
                      >
                        <Avatar name={c.cinema_name} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-sm truncate">{c.cinema_name}</span>
                            <span className="text-[11px] text-gray-500 dark:text-gray-400 shrink-0">
                              {relTime(c.last_ts)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                              {c.last_sender === '@cine.bot' && (
                                <Bot className="inline w-3 h-3 text-blue-500 mr-1 -mt-0.5" />
                              )}
                              {c.last_message}
                            </p>
                            {c.unread_count > 0 && (
                              <span className="text-[10px] font-bold text-white bg-gradient-to-r from-blue-500 to-purple-600 px-1.5 py-0.5 rounded-full min-w-[18px] text-center shrink-0">
                                {c.unread_count}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-500">
                            <span className="font-mono">{c.chat_id}</span>
                            {c.member_count !== undefined && (
                              <span className="inline-flex items-center gap-0.5">
                                <Users className="w-2.5 h-2.5" />
                                {c.member_count}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </aside>

          {/* Thread */}
          <section className="flex flex-col min-w-0 min-h-0 bg-gradient-to-br from-white/20 to-white/10 dark:from-slate-900/30 dark:to-slate-900/10">
            {!activeChat ? (
              <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                <MessageCircle className="w-12 h-12 mr-3 opacity-30" />
                Selecione um grupo para começar
              </div>
            ) : (
              <>
                {/* Header da conversa */}
                <header className="px-4 py-3 border-b border-white/10 flex items-center gap-3 bg-white/40 dark:bg-slate-900/40 backdrop-blur-sm">
                  <Avatar name={activeChat.cinema_name} />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{activeChat.cinema_name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      <span className="font-mono">{activeChat.chat_id}</span>
                      {activeChat.city && <> · {activeChat.city}</>}
                      {activeChat.member_count !== undefined && (
                        <>
                          {' '}
                          ·{' '}
                          <Users className="inline w-3 h-3 -mt-0.5" /> {activeChat.member_count}{' '}
                          membros
                        </>
                      )}
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300">
                    {activeChat.message_count.toLocaleString('pt-BR')} msgs
                  </span>
                </header>

                {/* Mensagens */}
                <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-1" style={{ scrollbarGutter: 'stable' }}>
                  {msgLoading && (
                    <div className="text-center text-sm text-gray-400 py-8">Carregando…</div>
                  )}
                  {!msgLoading &&
                    messages.map((m, i) => {
                      const prev = messages[i - 1];
                      const showSender =
                        !m.is_bot &&
                        (!prev || prev.sender_handle !== m.sender_handle || prev.is_bot !== m.is_bot);
                      return (
                        <Bubble
                          key={String(m.id)}
                          msg={m}
                          showSender={showSender}
                          replyTo={
                            m.reply_to_id
                              ? messages.find((x) => x.id === m.reply_to_id)
                              : undefined
                          }
                        />
                      );
                    })}
                  <div ref={threadEndRef} />
                </div>

                {/* Composer */}
                <div className="border-t border-white/10 p-3 bg-white/40 dark:bg-slate-900/40">
                  <div className="flex items-end gap-2">
                    <button
                      type="button"
                      className="p-2 rounded-lg text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      tabIndex={-1}
                    >
                      <Smile className="w-5 h-5" />
                    </button>

                    <textarea
                      ref={inputRef}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={onKeyDown}
                      placeholder="Mensagem como CineBot…"
                      rows={1}
                      className="flex-1 px-4 py-2 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-gray-300/60 dark:border-gray-600/60 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none max-h-32"
                    />

                    <button
                      onClick={send}
                      disabled={!draft.trim() || sending}
                      className="p-2.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label="Enviar"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                  {sendError && (
                    <div className="mt-2 text-xs px-3 py-2 rounded-lg bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      Falha ao enviar: {sendError}
                    </div>
                  )}
                  <p className="mt-2 text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Bot className="w-3 h-3" />
                    Enter envia · Shift+Enter quebra linha · Mensagens são enviadas pelo contato do bot
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Subcomponentes
// ---------------------------------------------------------------------------

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  // Hash simples para variar a cor
  const hash = Array.from(name).reduce((a, c) => a + c.charCodeAt(0), 0);
  const palette = [
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-emerald-500 to-emerald-600',
    'from-amber-500 to-amber-600',
    'from-indigo-500 to-indigo-600',
  ];
  const grad = palette[hash % palette.length];
  return (
    <div
      className={`w-10 h-10 shrink-0 rounded-full bg-gradient-to-br ${grad} flex items-center justify-center text-white text-sm font-bold shadow-md`}
    >
      {initials}
    </div>
  );
}

function Bubble({
  msg,
  showSender,
  replyTo,
}: {
  msg: ChatMessage;
  showSender: boolean;
  replyTo?: ChatMessage;
}) {
  const isBot = msg.is_bot;
  return (
    <div className={`flex ${isBot ? 'justify-end' : 'justify-start'} group`}>
      <div className={`max-w-[78%] flex flex-col ${isBot ? 'items-end' : 'items-start'}`}>
        {showSender && !isBot && (
          <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-0.5 ml-3">
            {msg.sender_name}{' '}
            <span className="text-gray-400 font-normal">{msg.sender_handle}</span>
          </span>
        )}

        <div
          className={`relative px-3 py-2 rounded-2xl shadow-sm ${
            isBot
              ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-br-md'
              : 'bg-white/80 dark:bg-slate-800/80 text-gray-900 dark:text-gray-100 rounded-bl-md border border-white/40 dark:border-white/5'
          }`}
        >
          {replyTo && (
            <div
              className={`text-[11px] mb-1 px-2 py-1 rounded-md border-l-2 truncate ${
                isBot
                  ? 'bg-white/15 border-white/60 text-white/90'
                  : 'bg-black/5 dark:bg-white/5 border-blue-500 text-gray-600 dark:text-gray-400'
              }`}
            >
              <span className="font-semibold">{replyTo.sender_handle}</span>{' '}
              <span className="opacity-80">{truncate(replyTo.text, 80)}</span>
            </div>
          )}
          <p className="text-sm whitespace-pre-wrap break-words leading-snug">
            {msg.text}
          </p>
          <div
            className={`flex items-center gap-1 mt-1 text-[10px] ${
              isBot ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'
            } justify-end`}
          >
            {msg.intent && (
              <span
                className={`px-1.5 rounded ${
                  isBot ? 'bg-white/15' : 'bg-black/5 dark:bg-white/5'
                }`}
              >
                {msg.intent}
              </span>
            )}
            <span>{formatTime(msg.timestamp)}</span>
            {isBot &&
              (msg.pending ? (
                <Check className="w-3 h-3 opacity-60" />
              ) : (
                <CheckCheck className="w-3 h-3" />
              ))}
          </div>
        </div>

        {msg.sentiment_label && !isBot && (
          <span
            className={`text-[10px] mt-0.5 ml-3 px-1.5 py-0.5 rounded ${
              msg.sentiment_label === 'positive'
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : msg.sentiment_label === 'negative'
                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  : 'bg-slate-500/15 text-slate-700 dark:text-slate-300'
            } opacity-0 group-hover:opacity-100 transition-opacity`}
          >
            {msg.sentiment_label}
          </span>
        )}
      </div>
    </div>
  );
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function relTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60_000);
  if (m < 1) return 'agora';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1) + '…';
}
