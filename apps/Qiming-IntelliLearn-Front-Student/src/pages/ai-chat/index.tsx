import {
  ArrowLeftOutlined,
  DeleteOutlined,
  MessageOutlined,
  PlusOutlined,
  RobotOutlined,
  SendOutlined,
  UserOutlined
} from '@ant-design/icons';
import { App, Avatar, Button, Empty, Input, Modal, Spin, Tag } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createAiChatSession,
  deleteAiChatSession,
  getAiChatMessages,
  getAiChatSessions,
  streamAiChatMessage
} from '../../api/ai-chat';
import type { StudentAiChatMessage, StudentAiChatSession, StudentAiChatStreamEvent } from '../../types/student';
import { getStudentLoginSession } from '../../utils/auth';

const { TextArea } = Input;

export default function AiChatPage() {
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const loginSession = useMemo(() => getStudentLoginSession(), []);
  const [sessions, setSessions] = useState<StudentAiChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<number | null>(null);
  const [messages, setMessages] = useState<StudentAiChatMessage[]>([]);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const activeSession = sessions.find((item) => item.id === activeSessionId) ?? null;

  const loadMessages = async (sessionId: number) => {
    setMessageLoading(true);
    try {
      const res = await getAiChatMessages(sessionId);
      setMessages(res);
    } catch {
      message.error('获取消息失败');
    } finally {
      setMessageLoading(false);
    }
  };

  const loadSessions = async () => {
    setSessionLoading(true);
    try {
      const res = await getAiChatSessions();
      if (res.length > 0) {
        setSessions(res);
        setActiveSessionId((current) => current ?? res[0].id);
        await loadMessages(res[0].id);
        return;
      }
      const created = await createAiChatSession();
      setSessions([created]);
      setActiveSessionId(created.id);
      setMessages([]);
    } catch {
      message.error('初始化问答会话失败');
    } finally {
      setSessionLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  const handleSelectSession = async (sessionId: number) => {
    if (sessionId === activeSessionId) {
      return;
    }
    setActiveSessionId(sessionId);
    await loadMessages(sessionId);
  };

  const handleCreateSession = async () => {
    try {
      const created = await createAiChatSession();
      setSessions((prev) => [created, ...prev]);
      setActiveSessionId(created.id);
      setMessages([]);
    } catch {
      message.error('创建会话失败');
    }
  };

  const handleDeleteSession = async (session: StudentAiChatSession) => {
    modal.confirm({
      title: '删除这个会话？',
      content: '删除后将不会在会话列表中显示。',
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      async onOk() {
        try {
          await deleteAiChatSession(session.id);
          const nextSessions = sessions.filter((item) => item.id !== session.id);
          setSessions(nextSessions);
          if (activeSessionId === session.id) {
            const nextSession = nextSessions[0];
            setActiveSessionId(nextSession?.id ?? null);
            if (nextSession) {
              await loadMessages(nextSession.id);
            } else {
              setMessages([]);
            }
          }
        } catch {
          message.error('删除会话失败');
        }
      }
    });
  };

  const handleSend = async () => {
    const content = input.trim();
    if (!content || !activeSessionId || sending) {
      return;
    }
    setSending(true);
    setInput('');
    const tempAssistantId = -Date.now();
    try {
      await streamAiChatMessage(activeSessionId, content, (event) => {
        handleStreamEvent(event, tempAssistantId);
      });
      const latestSessions = await getAiChatSessions();
      setSessions(latestSessions);
    } catch {
      message.error('发送失败');
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleStreamEvent = (event: StudentAiChatStreamEvent, tempAssistantId: number) => {
    if (event.type === 'USER_MESSAGE_SAVED' && event.data) {
      setMessages((prev) => [...prev, event.data as StudentAiChatMessage]);
      return;
    }

    if (event.type === 'TOKEN') {
      const delta = (event.data as { delta?: string } | null)?.delta ?? '';
      if (!delta) {
        return;
      }
      setMessages((prev) => {
        const existing = prev.find((item) => item.id === tempAssistantId);
        if (existing) {
          return prev.map((item) => item.id === tempAssistantId ? { ...item, content: `${item.content}${delta}` } : item);
        }
        return [
          ...prev,
          {
            id: tempAssistantId,
            sessionId: activeSessionId ?? 0,
            role: 'assistant',
            content: delta,
            contentType: 'markdown',
            tokenCount: 0,
            sourceRefsJson: '[]',
            modelName: 'mock-student-assistant',
            finishReason: undefined,
            compressed: false,
            createdAt: new Date().toISOString()
          }
        ];
      });
      return;
    }

    if (event.type === 'MESSAGE_DONE' && event.data) {
      const assistantMessage = event.data as StudentAiChatMessage;
      setMessages((prev) => {
        const hasTemp = prev.some((item) => item.id === tempAssistantId);
        if (hasTemp) {
          return prev.map((item) => item.id === tempAssistantId ? assistantMessage : item);
        }
        return [...prev, assistantMessage];
      });
      return;
    }

    if (event.type === 'ERROR') {
      message.error(event.message || '回答生成失败');
    }
  };

  return (
    <div className="student-ai-chat-shell">
      <aside className="student-ai-chat-sidebar">
        <div className="student-ai-chat-brand">
          <button type="button" className="student-ai-chat-back" onClick={() => navigate('/learning-home')}>
            <ArrowLeftOutlined />
          </button>
          <div>
            <div className="student-ai-chat-brand-title">AI 学习助手</div>
            <div className="student-ai-chat-brand-subtitle">{loginSession?.studentName || '学员同学'}</div>
          </div>
        </div>

        <Button className="student-ai-chat-new" type="primary" icon={<PlusOutlined />} onClick={handleCreateSession}>
          新建对话
        </Button>

        <div className="student-ai-chat-session-list">
          {sessionLoading ? (
            <div className="student-ai-chat-loading"><Spin /></div>
          ) : sessions.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无对话" />
          ) : sessions.map((session) => (
            <button
              type="button"
              key={session.id}
              className={`student-ai-chat-session${session.id === activeSessionId ? ' is-active' : ''}`}
              onClick={() => handleSelectSession(session.id)}
            >
              <span className="student-ai-chat-session-icon"><MessageOutlined /></span>
              <span className="student-ai-chat-session-main">
                <strong>{session.title || '新对话'}</strong>
                <small>{formatSessionTime(session.lastMessageAt)} · {session.messageCount || 0} 条消息</small>
              </span>
              <span
                role="button"
                tabIndex={0}
                className="student-ai-chat-session-delete"
                onClick={(event) => {
                  event.stopPropagation();
                  handleDeleteSession(session);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.stopPropagation();
                    handleDeleteSession(session);
                  }
                }}
              >
                <DeleteOutlined />
              </span>
            </button>
          ))}
        </div>
      </aside>

      <main className="student-ai-chat-main">
        <header className="student-ai-chat-header">
          <div>
            <div className="student-ai-chat-eyebrow">启明智学知识问答</div>
            <h1>{activeSession?.title || '新对话'}</h1>
          </div>
          <div className="student-ai-chat-header-tags">
            <Tag color="green">会话已保存</Tag>
            <Tag color="orange">RAG 接入中</Tag>
          </div>
        </header>

        <section className="student-ai-chat-messages">
          {messageLoading ? (
            <div className="student-ai-chat-loading"><Spin /></div>
          ) : messages.length === 0 ? (
            <div className="student-ai-chat-empty">
              <RobotOutlined />
              <h2>向你的学习资料提问</h2>
              <p>可以先问作业、课程安排、知识点解释。当前版本先保存会话，后续会接入知识库检索和流式回答。</p>
              <div className="student-ai-chat-prompts">
                {['今天的作业有什么要求？', '帮我解释一下 Java 线程池', '我该怎么复习这一节课？'].map((item) => (
                  <button type="button" key={item} onClick={() => setInput(item)}>{item}</button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((item) => <ChatBubble key={item.id} message={item} />)
          )}
          {sending ? (
            <div className="student-ai-chat-thinking">
              <Avatar icon={<RobotOutlined />} />
              <span>正在整理回答...</span>
            </div>
          ) : null}
          <div ref={messageEndRef} />
        </section>

        <footer className="student-ai-chat-composer">
          <TextArea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onPressEnter={(event) => {
              if (!event.shiftKey) {
                event.preventDefault();
                handleSend();
              }
            }}
            maxLength={2000}
            autoSize={{ minRows: 1, maxRows: 5 }}
            placeholder="输入你的问题，按 Enter 发送，Shift + Enter 换行"
          />
          <Button type="primary" icon={<SendOutlined />} loading={sending} disabled={!input.trim() || !activeSessionId} onClick={handleSend}>
            发送
          </Button>
        </footer>
      </main>
    </div>
  );
}

function ChatBubble({ message }: { message: StudentAiChatMessage }) {
  const isUser = message.role === 'user';
  const isMarkdown = !isUser && message.contentType === 'markdown';
  return (
    <article className={`student-ai-chat-bubble-row${isUser ? ' is-user' : ' is-assistant'}`}>
      <Avatar className="student-ai-chat-bubble-avatar" icon={isUser ? <UserOutlined /> : <RobotOutlined />} />
      <div className="student-ai-chat-bubble">
        <div className="student-ai-chat-bubble-meta">
          <span>{isUser ? '我' : 'AI 学习助手'}</span>
          <time>{dayjs(message.createdAt).format('HH:mm')}</time>
        </div>
        {isMarkdown ? (
          <div
            className="student-ai-chat-bubble-markdown"
            dangerouslySetInnerHTML={{ __html: renderMarkdownToHtml(message.content) }}
          />
        ) : (
          <div className="student-ai-chat-bubble-content">{message.content}</div>
        )}
      </div>
    </article>
  );
}

function formatSessionTime(value?: string) {
  if (!value) {
    return '刚刚';
  }
  const time = dayjs(value);
  if (time.isSame(dayjs(), 'day')) {
    return time.format('HH:mm');
  }
  return time.format('MM-DD');
}

function renderMarkdownToHtml(markdown?: string) {
  const normalized = (markdown || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return '';
  }

  const lines = normalized.split('\n');
  const html: string[] = [];
  let paragraphBuffer: string[] = [];
  let listItems: string[] = [];
  let orderedListItems: string[] = [];
  let codeBuffer: string[] = [];
  let inCodeBlock = false;

  const flushParagraph = () => {
    if (!paragraphBuffer.length) {
      return;
    }
    html.push(`<p>${renderInline(paragraphBuffer.join('<br />'))}</p>`);
    paragraphBuffer = [];
  };

  const flushList = () => {
    if (listItems.length) {
      html.push(`<ul>${listItems.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`);
      listItems = [];
    }
    if (orderedListItems.length) {
      html.push(`<ol>${orderedListItems.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`);
      orderedListItems = [];
    }
  };

  const flushCodeBlock = () => {
    if (!codeBuffer.length) {
      return;
    }
    html.push(`<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
    codeBuffer = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      flushParagraph();
      flushList();
      if (inCodeBlock) {
        flushCodeBlock();
      }
      inCodeBlock = !inCodeBlock;
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    if (trimmed.startsWith('# ')) {
      flushParagraph();
      flushList();
      html.push(`<h1>${renderInline(trimmed.slice(2))}</h1>`);
      continue;
    }

    if (trimmed.startsWith('## ')) {
      flushParagraph();
      flushList();
      html.push(`<h2>${renderInline(trimmed.slice(3))}</h2>`);
      continue;
    }

    if (trimmed.startsWith('### ')) {
      flushParagraph();
      flushList();
      html.push(`<h3>${renderInline(trimmed.slice(4))}</h3>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushParagraph();
      orderedListItems = [];
      listItems.push(trimmed.replace(/^[-*]\s+/, ''));
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      flushParagraph();
      listItems = [];
      orderedListItems.push(trimmed.replace(/^\d+\.\s+/, ''));
      continue;
    }

    flushList();
    paragraphBuffer.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushCodeBlock();
  return html.join('');
}

function renderInline(text: string) {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
