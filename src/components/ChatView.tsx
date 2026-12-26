import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Paperclip,
  Send,
  Trash2,
  Lock,
  ExternalLink,
  X,
  Image as ImageIcon,
  Video,
  MessageSquarePlus,
  Shield,
  Users,
  Clock,
  ChevronLeft,
} from 'lucide-react';
import {
  HANDLE_REGEX,
  MAX_MESSAGE_LEN,
  MAX_SYMBOL_LEN,
  sanitizeHandle,
  getOrCreateClientToken,
} from '../lib/clientSession';
import { DEFAULT_STUDY_CHANNELS, buildTradingViewChartUrl } from '../data/tradingData';

interface ChatMessageData {
  id: string;
  roomKind: 'channel' | 'direct';
  roomId: string;
  senderId: string;
  senderHandle: string;
  senderColor: string;
  text: string;
  mediaType: 'none' | 'image' | 'video';
  mediaId: string;
  mediaMime: string;
  mediaName: string;
  mediaSize: number;
  expiresAtMs: number;
  tradingViewSymbol: string;
  createdAtMs: number;
}

interface DirectChatData {
  id: string;
  participantIds: string[];
  participantHandles: string[];
  updatedAtMs: number;
}

interface PendingAttachment {
  file: File;
  kind: 'image' | 'video';
  previewUrl: string;
}

interface ChatViewProps {
  handle: string;
  avatarColor: string;
  ephemeralMediaHours: number;
  onUpdateEphemeralHours: (hours: number) => void;
  onHandleChanged: (nextHandle: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatExpiryLabel(expiresAtMs: number): string | null {
  if (!expiresAtMs || expiresAtMs <= 0) return null;
  const remainingMs = expiresAtMs - Date.now();
  if (remainingMs <= 0) return 'Expired';
  const hours = Math.ceil(remainingMs / (60 * 60 * 1000));
  if (hours < 24) return `Hides in ${hours}h`;
  return `Hides in ${Math.ceil(hours / 24)}d`;
}

function PrivateMedia({
  mediaId,
  mediaType,
  mediaName,
  mediaSize,
  expiresAtMs,
  clientToken,
  onZoom,
}: {
  mediaId: string;
  mediaType: 'image' | 'video';
  mediaName: string;
  mediaSize: number;
  expiresAtMs: number;
  clientToken: string;
  onZoom: (url: string, alt: string) => void;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'expired' | 'error'>('loading');

  useEffect(() => {
    if (expiresAtMs > 0 && Date.now() > expiresAtMs) {
      setStatus('expired');
      return;
    }
    let cancelled = false;
    fetch(`/api/media/${encodeURIComponent(mediaId)}/token`, {
      method: 'POST',
      headers: { 'X-Client-Token': clientToken },
    })
      .then(async (res) => {
        if (res.status === 404 || res.status === 410) {
          if (!cancelled) setStatus('expired');
          return;
        }
        if (!res.ok) {
          if (!cancelled) setStatus('error');
          return;
        }
        const data = (await res.json()) as { url: string };
        if (!cancelled) {
          setUrl(data.url);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [mediaId, expiresAtMs, clientToken]);

  if (status === 'expired') {
    return (
      <div className="mt-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs text-[#5B6472] inline-flex items-center gap-2">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        Media expired and removed for privacy
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="mt-2 rounded-xl border border-[#FECACA] bg-[#FEF3F2] px-3 py-2 text-xs text-[#991B1B]">
        Could not load attachment
      </div>
    );
  }

  if (status === 'loading' || !url) {
    return <div className="mt-2 w-56 h-32 rounded-xl bg-[#F1F5F9] animate-pulse" />;
  }

  if (mediaType === 'video') {
    return (
      <div className="mt-2 max-w-sm overflow-hidden rounded-xl border border-[#E5E7EB] bg-black">
        <video
          src={url}
          controls
          playsInline
          preload="metadata"
          className="w-full max-h-72 object-contain"
        />
        <div className="bg-[#0F172A] px-3 py-1.5 text-[11px] text-slate-300 flex items-center justify-between gap-2">
          <span className="truncate">{mediaName}</span>
          <span className="font-mono shrink-0">{formatFileSize(mediaSize)}</span>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onZoom(url, mediaName)}
      className="mt-2 block max-w-xs sm:max-w-sm overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] hover:opacity-95 transition-opacity text-left"
    >
      <img
        src={url}
        alt={mediaName}
        referrerPolicy="no-referrer"
        className="w-full max-h-72 object-cover block"
      />
    </button>
  );
}

export function ChatView({
  handle,
  avatarColor,
  ephemeralMediaHours,
  onUpdateEphemeralHours,
  onHandleChanged,
}: ChatViewProps) {
  const [clientToken] = useState(() => getOrCreateClientToken());
  const [clientId, setClientId] = useState<string>('');
  const [sessionHandle, setSessionHandle] = useState(handle);
  const [joinedChannels, setJoinedChannels] = useState<string[]>([]);
  const [directChats, setDirectChats] = useState<DirectChatData[]>([]);

  const [roomKind, setRoomKind] = useState<'channel' | 'direct'>('channel');
  const [activeRoomId, setActiveRoomId] = useState<string>(DEFAULT_STUDY_CHANNELS[0].id);
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const [loadingSession, setLoadingSession] = useState(true);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [messages, setMessages] = useState<ChatMessageData[]>([]);

  const [text, setText] = useState('');
  const [symbolTag, setSymbolTag] = useState('');
  const [showSymbolInput, setShowSymbolInput] = useState(false);
  const [attachment, setAttachment] = useState<PendingAttachment | null>(null);
  const [expiryHours, setExpiryHours] = useState<number>(ephemeralMediaHours);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [showNewDm, setShowNewDm] = useState(false);
  const [dmHandleInput, setDmHandleInput] = useState('');
  const [dmBusy, setDmBusy] = useState(false);

  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [editHandle, setEditHandle] = useState(handle);
  const [handleError, setHandleError] = useState<string | null>(null);
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const [zoomMedia, setZoomMedia] = useState<{ url: string; alt: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExpiryHours(ephemeralMediaHours);
  }, [ephemeralMediaHours]);

  useEffect(() => {
    return () => {
      if (attachment?.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
    };
  }, [attachment]);

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/chat/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Token': clientToken,
        },
        body: JSON.stringify({ handle, avatarColor }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        clientId: string;
        member: { handle: string; avatarColor: string };
        joinedChannels: string[];
        directChats: DirectChatData[];
      };
      setClientId(data.clientId);
      setSessionHandle(data.member.handle);
      setEditHandle(data.member.handle);
      setJoinedChannels(data.joinedChannels || []);
      setDirectChats(data.directChats || []);
      if (data.member.handle !== handle) {
        onHandleChanged(data.member.handle);
      }
    } catch {
      setChatError('Could not connect to chat service.');
    } finally {
      setLoadingSession(false);
    }
  }, [clientToken, handle, avatarColor, onHandleChanged]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const isMember =
    roomKind === 'direct' || joinedChannels.includes(activeRoomId);

  const loadMessages = useCallback(async () => {
    if (!isMember || !activeRoomId || !clientId) return;
    try {
      const res = await fetch(
        `/api/chat/rooms/${roomKind}/${encodeURIComponent(activeRoomId)}/messages`,
        { headers: { 'X-Client-Token': clientToken } },
      );
      if (!res.ok) return;
      const data = (await res.json()) as { messages: ChatMessageData[] };
      setMessages(data.messages || []);
    } catch {
      // keep existing messages on transient error
    }
  }, [isMember, activeRoomId, roomKind, clientToken, clientId]);

  useEffect(() => {
    setMessages([]);
    if (!isMember || !clientId) return;
    void loadMessages();
    const timer = window.setInterval(() => {
      void loadMessages();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isMember, clientId, loadMessages]);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  async function handleJoinChannel() {
    if (roomKind !== 'channel') return;
    setJoiningRoom(true);
    setChatError(null);
    try {
      const res = await fetch(
        `/api/chat/channels/${encodeURIComponent(activeRoomId)}/join`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Client-Token': clientToken,
          },
          body: JSON.stringify({ handle: sessionHandle, avatarColor }),
        },
      );
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'Unable to join room.');
      }
      setJoinedChannels((prev) =>
        prev.includes(activeRoomId) ? prev : [...prev, activeRoomId],
      );
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to join room.');
    } finally {
      setJoiningRoom(false);
    }
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    setChatError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const isImg = file.type.startsWith('image/');
    const isVid = file.type.startsWith('video/');
    if (!isImg && !isVid) {
      setChatError('Choose a JPEG, PNG, WebP, GIF photo or MP4, WebM, MOV video.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setChatError('Maximum attachment size is 25 MB.');
      return;
    }
    if (attachment?.previewUrl) {
      URL.revokeObjectURL(attachment.previewUrl);
    }
    setAttachment({
      file,
      kind: isImg ? 'image' : 'video',
      previewUrl: URL.createObjectURL(file),
    });
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setChatError(null);
    const trimmedText = text.trim().slice(0, MAX_MESSAGE_LEN);
    const cleanedSymbol = symbolTag.trim().toUpperCase().slice(0, MAX_SYMBOL_LEN);
    if (!trimmedText && !attachment) return;

    setSending(true);
    try {
      let mediaType: 'none' | 'image' | 'video' = 'none';
      let mediaId = '';

      if (attachment) {
        const formData = new FormData();
        formData.append('file', attachment.file);
        formData.append('expiresInHours', String(expiryHours));

        const uploadRes = await fetch('/api/media/upload', {
          method: 'POST',
          headers: { 'X-Client-Token': clientToken },
          body: formData,
        });
        if (!uploadRes.ok) {
          const errPayload = (await uploadRes.json().catch(() => ({}))) as { error?: string };
          throw new Error(errPayload.error || 'Media upload failed.');
        }
        const uploaded = (await uploadRes.json()) as {
          mediaId: string;
          mediaType: 'image' | 'video';
        };
        mediaType = uploaded.mediaType;
        mediaId = uploaded.mediaId;
      }

      const res = await fetch(
        `/api/chat/rooms/${roomKind}/${encodeURIComponent(activeRoomId)}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Client-Token': clientToken,
          },
          body: JSON.stringify({
            text: trimmedText,
            mediaType,
            mediaId,
            tradingViewSymbol: cleanedSymbol,
          }),
        },
      );
      if (!res.ok) {
        const errPayload = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errPayload.error || 'Message failed to send.');
      }
      const data = (await res.json()) as { message: ChatMessageData };
      setMessages((prev) => [...prev, data.message]);

      setText('');
      setSymbolTag('');
      setShowSymbolInput(false);
      if (attachment?.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
      setAttachment(null);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Message failed to send.');
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteMessage(msg: ChatMessageData) {
    if (msg.senderId !== clientId) return;
    try {
      const res = await fetch(`/api/chat/messages/${encodeURIComponent(msg.id)}`, {
        method: 'DELETE',
        headers: { 'X-Client-Token': clientToken },
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      }
    } catch {
      setChatError('Could not delete message.');
    }
  }

  async function handleStartDirectChat(e: React.FormEvent) {
    e.preventDefault();
    setChatError(null);
    const cleaned = sanitizeHandle(dmHandleInput).toLowerCase();
    if (cleaned.length < 2 || !HANDLE_REGEX.test(cleaned)) {
      setChatError('Enter a valid trader handle (2–32 characters).');
      return;
    }

    setDmBusy(true);
    try {
      const res = await fetch('/api/chat/direct', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Token': clientToken,
        },
        body: JSON.stringify({ handle: cleaned }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        directChat?: DirectChatData;
        error?: string;
      };
      if (!res.ok || !data.directChat) {
        throw new Error(data.error || 'Unable to start direct chat.');
      }
      const dc = data.directChat;
      setDirectChats((prev) =>
        prev.some((item) => item.id === dc.id) ? prev : [dc, ...prev],
      );
      setDmHandleInput('');
      setShowNewDm(false);
      setRoomKind('direct');
      setActiveRoomId(dc.id);
      setMobileShowThread(true);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to start direct chat.');
    } finally {
      setDmBusy(false);
    }
  }

  async function handleSavePrivacy(e: React.FormEvent) {
    e.preventDefault();
    setHandleError(null);
    const cleaned = sanitizeHandle(editHandle);
    if (cleaned.length < 2 || !HANDLE_REGEX.test(cleaned)) {
      setHandleError('Use 2–32 letters, numbers, dots, dashes, or underscores.');
      return;
    }

    setSavingPrivacy(true);
    try {
      const res = await fetch('/api/chat/handle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Token': clientToken,
        },
        body: JSON.stringify({ handle: cleaned }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        member?: { handle: string };
        error?: string;
      };
      if (!res.ok || !data.member) {
        setHandleError(data.error || 'Could not update handle.');
        return;
      }
      setSessionHandle(data.member.handle);
      onHandleChanged(data.member.handle);
      onUpdateEphemeralHours(expiryHours);
      setShowPrivacyModal(false);
    } finally {
      setSavingPrivacy(false);
    }
  }

  const activeChannelSeed =
    roomKind === 'channel'
      ? DEFAULT_STUDY_CHANNELS.find((c) => c.id === activeRoomId)
      : null;

  const activeDirectChat =
    roomKind === 'direct'
      ? directChats.find((d) => d.id === activeRoomId)
      : null;

  const activeRoomTitle = activeChannelSeed
    ? activeChannelSeed.name
    : activeDirectChat
      ? activeDirectChat.participantHandles.find((h) => h !== sessionHandle) || 'Private chat'
      : 'Study chat';

  const activeRoomTopic = activeChannelSeed
    ? activeChannelSeed.topic
    : 'Private 1-on-1 chat · No login, email, or phone required.';

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px] max-h-[calc(100vh-180px)]">
        {/* Rooms & Direct Chats sidebar */}
        <aside
          className={`lg:col-span-4 border-r border-[#E5E7EB] flex flex-col bg-[#FAFBFD] overflow-y-auto ${
            mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between gap-2 bg-white">
            <div>
              <h1 className="text-lg font-bold text-[#111827] leading-tight">Private Study Chat</h1>
              <div className="text-xs text-[#5B6472] mt-0.5 flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-[#0F766E]" />
                <span>@{sessionHandle} · anonymous handle</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(true)}
              aria-label="Privacy settings"
              className="min-w-[40px] min-h-[40px] rounded-xl border border-[#E5E7EB] hover:bg-[#F8FAFC] flex items-center justify-center text-[#111827] transition-colors shrink-0"
            >
              <Shield className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-5 flex-1">
            <div>
              <div className="px-2 mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5B6472]">
                <Users className="w-3.5 h-3.5" />
                Study rooms
              </div>
              <div className="space-y-1">
                {DEFAULT_STUDY_CHANNELS.map((ch) => {
                  const active = roomKind === 'channel' && activeRoomId === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setRoomKind('channel');
                        setActiveRoomId(ch.id);
                        setMobileShowThread(true);
                      }}
                      className={`w-full px-3 py-2.5 min-h-[52px] rounded-xl text-left transition-colors ${
                        active
                          ? 'bg-white border border-[#E5E7EB] text-[#111827] shadow-sm'
                          : 'text-[#374151] hover:bg-white/70 border border-transparent'
                      }`}
                    >
                      <div className="text-sm font-semibold">{ch.name}</div>
                      <div className="text-xs text-[#5B6472] truncate">{ch.topic}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="px-2 mb-1.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5B6472]">Direct messages</span>
                <button
                  type="button"
                  onClick={() => setShowNewDm((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#115E59] min-h-[32px] px-1"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  New
                </button>
              </div>

              {showNewDm && (
                <form onSubmit={handleStartDirectChat} className="px-1 mb-2.5 space-y-2">
                  <input
                    type="text"
                    value={dmHandleInput}
                    onChange={(e) => setDmHandleInput(e.target.value)}
                    placeholder="Exact trader handle"
                    maxLength={32}
                    className="w-full min-h-[42px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm text-[#111827]"
                  />
                  <button
                    type="submit"
                    disabled={dmBusy}
                    className="w-full min-h-[40px] rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold transition-colors"
                  >
                    {dmBusy ? 'Searching...' : 'Start private chat'}
                  </button>
                </form>
              )}

              {directChats.length === 0 ? (
                <p className="px-2 text-xs text-[#64748B] leading-relaxed">
                  Start a private 1-on-1 chat using a peer&apos;s exact handle. Zero login, email, or phone info collected.
                </p>
              ) : (
                <div className="space-y-1">
                  {directChats.map((dm) => {
                    const peerHandle =
                      dm.participantHandles.find((h) => h !== sessionHandle) || 'Trader';
                    const active = roomKind === 'direct' && activeRoomId === dm.id;
                    return (
                      <button
                        key={dm.id}
                        type="button"
                        onClick={() => {
                          setRoomKind('direct');
                          setActiveRoomId(dm.id);
                          setMobileShowThread(true);
                        }}
                        className={`w-full px-3 py-2.5 min-h-[48px] rounded-xl text-left transition-colors ${
                          active
                            ? 'bg-white border border-[#E5E7EB] text-[#111827] shadow-sm'
                            : 'text-[#374151] hover:bg-white/70 border border-transparent'
                        }`}
                      >
                        <div className="text-sm font-semibold">@{peerHandle}</div>
                        <div className="text-xs text-[#5B6472]">Private photo &amp; video chat</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Active conversation pane */}
        <section
          className={`lg:col-span-8 flex flex-col min-h-0 bg-white ${
            !mobileShowThread ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileShowThread(false)}
              aria-label="Back to rooms"
              className="lg:hidden min-w-[40px] min-h-[40px] -ml-1 rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center text-[#111827]"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-[#111827] truncate">{activeRoomTitle}</h2>
              <p className="text-xs text-[#5B6472] truncate">{activeRoomTopic}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {loadingSession ? (
              <div className="h-full flex items-center justify-center text-sm text-[#5B6472]">
                Connecting to study room...
              </div>
            ) : !isMember ? (
              <div className="h-full flex items-center justify-center">
                <div className="max-w-sm text-center space-y-3 p-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#0F766E] mx-auto flex items-center justify-center">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#111827]">Join {activeRoomTitle}</h3>
                  <p className="text-sm text-[#5B6472] leading-relaxed">
                    Join anonymously as{' '}
                    <span className="font-semibold text-[#111827]">@{sessionHandle}</span> to view messages, chart photos, and walkthrough videos. No login required.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleJoinChannel()}
                    disabled={joiningRoom}
                    className="min-h-[48px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    {joiningRoom ? 'Joining...' : 'Join room'}
                  </button>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-center p-6">
                <div>
                  <p className="text-sm font-semibold text-[#111827]">No messages yet</p>
                  <p className="mt-1 text-xs text-[#5B6472] max-w-xs mx-auto">
                    Post a candlestick chart photo, short video walkthrough, or TradingView ticker to start a discussion.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const mine = msg.senderId === clientId;
                const expiryLabel = formatExpiryLabel(msg.expiresAtMs);
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${mine ? 'flex-row-reverse' : 'flex-row'}`}
                  >
                    <div
                      className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-white text-xs font-bold uppercase"
                      style={{ backgroundColor: msg.senderColor || '#0F766E' }}
                      aria-hidden="true"
                    >
                      {msg.senderHandle.slice(0, 1)}
                    </div>
                    <div
                      className={`max-w-[82%] sm:max-w-[72%] flex flex-col ${
                        mine ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs text-[#5B6472] mb-1">
                        <span className="font-semibold text-[#111827]">@{msg.senderHandle}</span>
                        <span className="tabular-nums">
                          {new Date(msg.createdAtMs).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {expiryLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{expiryLabel}</span>
                          </>
                        )}
                      </div>

                      <div
                        className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          mine ? 'bg-[#0F766E] text-white' : 'bg-[#F1F5F9] text-[#111827]'
                        }`}
                      >
                        {msg.text && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}

                        {msg.tradingViewSymbol && (
                          <a
                            href={buildTradingViewChartUrl(msg.tradingViewSymbol, 'D')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`mt-2 inline-flex items-center gap-1.5 text-xs font-mono font-semibold underline underline-offset-2 ${
                              mine ? 'text-white' : 'text-[#0F766E]'
                            }`}
                          >
                            View {msg.tradingViewSymbol} on TradingView
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      {msg.mediaType !== 'none' && msg.mediaId && (
                        <PrivateMedia
                          mediaId={msg.mediaId}
                          mediaType={msg.mediaType}
                          mediaName={msg.mediaName}
                          mediaSize={msg.mediaSize}
                          expiresAtMs={msg.expiresAtMs}
                          clientToken={clientToken}
                          onZoom={(url, alt) => setZoomMedia({ url, alt })}
                        />
                      )}

                      {mine && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteMessage(msg)}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#B42318] transition-colors min-h-[28px]"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {isMember && (
            <form
              onSubmit={handleSend}
              className="border-t border-[#E5E7EB] p-3 sm:p-4 bg-[#FAFBFD] space-y-2.5 shrink-0"
            >
              {chatError && (
                <div className="rounded-xl bg-[#FEF3F2] border border-[#FECACA] px-3 py-2 text-xs text-[#991B1B]">
                  {chatError}
                </div>
              )}

              {attachment && (
                <div className="flex items-center gap-3 p-2.5 bg-white border border-[#E5E7EB] rounded-xl">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F1F5F9] shrink-0 flex items-center justify-center">
                    {attachment.kind === 'image' ? (
                      <img
                        src={attachment.previewUrl}
                        alt="Pending upload preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Video className="w-6 h-6 text-[#0F766E]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#111827] truncate">
                      {attachment.file.name}
                    </div>
                    <div className="text-[11px] text-[#5B6472] mt-0.5">
                      {attachment.kind === 'image' ? 'Photo' : 'Video'} · {formatFileSize(attachment.file.size)}
                    </div>
                  </div>
                  <select
                    aria-label="Auto-expire media timer"
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(Number(e.target.value))}
                    className="min-h-[36px] rounded-lg border border-[#D1D5DB] bg-white px-2 text-xs text-[#111827]"
                  >
                    <option value={24}>Hide 24h</option>
                    <option value={168}>Hide 7d</option>
                    <option value={0}>Keep</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(attachment.previewUrl);
                      setAttachment(null);
                    }}
                    aria-label="Remove attachment"
                    className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-[#F1F5F9] flex items-center justify-center text-[#5B6472]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {showSymbolInput && (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={symbolTag}
                    onChange={(e) => setSymbolTag(e.target.value)}
                    maxLength={MAX_SYMBOL_LEN}
                    placeholder="TradingView symbol (e.g. BINANCE:BTCUSDT)"
                    className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-xs font-mono text-[#111827]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSymbolTag('');
                      setShowSymbolInput(false);
                    }}
                    className="min-h-[40px] px-3 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#5B6472]"
                  >
                    Remove
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                  onChange={handleFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach photo or video"
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-[#D1D5DB] bg-white hover:bg-[#F1F5F9] flex items-center justify-center text-[#111827] transition-colors shrink-0"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowSymbolInput((v) => !v)}
                  aria-label="Attach TradingView symbol"
                  className={`min-w-[44px] min-h-[44px] px-2.5 rounded-xl border flex items-center justify-center text-xs font-mono font-semibold transition-colors shrink-0 ${
                    showSymbolInput || symbolTag
                      ? 'border-[#0F766E] bg-[#ECFDF5] text-[#0F766E]'
                      : 'border-[#D1D5DB] bg-white text-[#5B6472] hover:bg-[#F1F5F9]'
                  }`}
                >
                  TV
                </button>

                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={MAX_MESSAGE_LEN}
                  placeholder="Share a note, setup question, or chart photo..."
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#D1D5DB] bg-white text-sm text-[#111827] placeholder:text-[#9CA3AF]"
                />

                <button
                  type="submit"
                  disabled={sending || (!text.trim() && !attachment)}
                  aria-label="Send message"
                  className="min-w-[48px] min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#64748B] px-1">
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="w-3 h-3" />
                  Photos &amp; videos up to 25 MB
                </span>
                <span>No email, phone, or login</span>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Privacy settings modal */}
      {showPrivacyModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={() => setShowPrivacyModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Chat privacy settings"
        >
          <form
            onSubmit={handleSavePrivacy}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111827]">Privacy Settings</h2>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                aria-label="Close privacy settings"
                className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-[#F1F5F9] flex items-center justify-center text-[#5B6472]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] p-3.5 text-xs text-[#5B6472] leading-relaxed">
              No account, email address, phone number, or password is collected. Your identity is an anonymous handle linked only to this browser.
            </div>

            <div>
              <label htmlFor="privacy-handle" className="block text-sm font-medium text-[#111827] mb-1.5">
                Public chat handle
              </label>
              <input
                id="privacy-handle"
                type="text"
                maxLength={32}
                value={editHandle}
                onChange={(e) => setEditHandle(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D1D5DB] text-sm text-[#111827]"
              />
              {handleError && <p className="mt-1 text-xs text-[#B42318]">{handleError}</p>}
            </div>

            <div>
              <label htmlFor="privacy-expiry" className="block text-sm font-medium text-[#111827] mb-1.5">
                Default photo &amp; video auto-expire
              </label>
              <select
                id="privacy-expiry"
                value={expiryHours}
                onChange={(e) => setExpiryHours(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#D1D5DB] bg-white text-sm text-[#111827]"
              >
                <option value={24}>Remove after 24 hours</option>
                <option value={168}>Remove after 7 days</option>
                <option value={0}>Keep until I delete</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="min-h-[44px] px-4 rounded-xl border border-[#E5E7EB] text-sm font-medium text-[#111827]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPrivacy}
                className="min-h-[44px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold"
              >
                {savingPrivacy ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lightbox zoom */}
      {zoomMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomMedia(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Chart image viewer"
        >
          <button
            type="button"
            onClick={() => setZoomMedia(null)}
            aria-label="Close image viewer"
            className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={zoomMedia.url}
            alt={zoomMedia.alt}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
