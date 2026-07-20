import {
  ArrowLeftOutlined,
  AudioOutlined,
  DisconnectOutlined,
  PhoneOutlined,
  SendOutlined,
  UserOutlined
} from '@ant-design/icons';
import { App, Avatar, Button, Input, Tag } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buildMockInterviewRealtimeUrl, createMockInterviewSession } from '../../api/mock-interview';
import type { MockInterviewSession } from '../../types/student';
import { getStudentLoginSession } from '../../utils/auth';

const TTS_SAMPLE_RATE = 24000;
const ASR_SAMPLE_RATE = 16000;
const MIN_SPEECH_RMS_THRESHOLD = 0.035;
const BARGE_IN_RMS_THRESHOLD = 0.055;
const NOISE_CALIBRATION_MS = 900;
const VOICE_FRAME_COUNT_TO_START = 4;
const SILENCE_TO_SUBMIT_MS = 900;
const MIN_ANSWER_MS = 280;

interface InterviewMessage {
  id: number;
  role: 'system' | 'interviewer' | 'student';
  content: string;
}

export default function MockInterviewPage() {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const loginSession = getStudentLoginSession();
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioPlayTimeRef = useRef(0);
  const audioSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micContextRef = useRef<AudioContext | null>(null);
  const micProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const micSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const micSilentGainRef = useRef<GainNode | null>(null);
  const listeningRef = useRef(false);
  const userSpeakingRef = useRef(false);
  const micStartedAtRef = useRef(0);
  const noiseFloorRef = useRef(0);
  const noiseSampleCountRef = useRef(0);
  const voiceFrameCountRef = useRef(0);
  const speechStartedAtRef = useRef(0);
  const silenceStartedAtRef = useRef(0);
  const messageIdRef = useRef(1);
  const [session, setSession] = useState<MockInterviewSession | null>(null);
  const [role, setRole] = useState('Java后端开发工程师');
  const [input, setInput] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [userSpeaking, setUserSpeaking] = useState(false);
  const [caption, setCaption] = useState('你将作为面试者参加模拟面试，AI 面试官会围绕岗位进行提问和追问。');
  const [messages, setMessages] = useState<InterviewMessage[]>([]);

  useEffect(() => () => {
    stopMic(false);
    stopAiPlayback();
    wsRef.current?.close();
    audioContextRef.current?.close();
  }, []);

  const appendMessage = (roleName: InterviewMessage['role'], content: string) => {
    setMessages((prev) => [...prev, { id: messageIdRef.current++, role: roleName, content }]);
  };

  const ensureAudioContext = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }
  };

  const startInterview = async () => {
    if (connecting || connected) {
      return;
    }
    setConnecting(true);
    try {
      await ensureAudioContext();
      const created = await createMockInterviewSession({
        title: `${role}模拟面试`,
        interviewRole: role
      });
      setSession(created);
      setCaption('正在连接 AI 面试官...');
      const ws = new WebSocket(buildMockInterviewRealtimeUrl(created));
      ws.binaryType = 'arraybuffer';
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        setConnecting(false);
        setCaption('AI 面试官正在准备开场，你可以随时直接说话打断。');
        startContinuousListening();
      };

      ws.onmessage = (event) => {
        if (typeof event.data !== 'string') {
          playPcmChunk(event.data);
          return;
        }
        handleWsEvent(event.data);
      };

      ws.onerror = () => {
        message.error('模拟面试连接异常');
      };

      ws.onclose = () => {
        stopMic(false);
        setConnected(false);
        setConnecting(false);
        setSpeaking(false);
        setCaption('通话已结束。');
      };
    } catch (error: any) {
      setConnecting(false);
      message.error(error?.message || '创建模拟面试失败');
    }
  };

  const handleWsEvent = (raw: string) => {
    try {
      const event = JSON.parse(raw);
      if (event.type === 'ERROR') {
        setCaption(event.message || '实时面试发生错误');
        appendMessage('system', event.message || '实时面试发生错误');
        return;
      }
      if (event.type === 'CONNECTED') {
        setCaption('火山 Realtime 会话已建立，等待面试官开场。');
        return;
      }
      const content = extractEventText(event.event, event.payload);
      if (!content || content.includes('请你作为面试官开始本次模拟面试')) {
        return;
      }
      const roleName = event.event === 451 ? 'student' : 'interviewer';
      setCaption(content);
      appendMessage(roleName, content);
    } catch {
      setCaption(raw);
    }
  };

  const playPcmChunk = async (data: ArrayBuffer) => {
    if (userSpeakingRef.current) {
      return;
    }
    await ensureAudioContext();
    const audioContext = audioContextRef.current;
    if (!audioContext || data.byteLength < 2) {
      return;
    }

    const pcm = new Int16Array(data);
    const audioBuffer = audioContext.createBuffer(1, pcm.length, TTS_SAMPLE_RATE);
    const channel = audioBuffer.getChannelData(0);
    for (let index = 0; index < pcm.length; index += 1) {
      channel[index] = Math.max(-1, Math.min(1, pcm[index] / 32768));
    }

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    source.onended = () => {
      audioSourcesRef.current = audioSourcesRef.current.filter((item) => item !== source);
      if (!audioSourcesRef.current.length) {
        setSpeaking(false);
      }
    };
    const startAt = Math.max(audioContext.currentTime + 0.02, audioPlayTimeRef.current);
    source.start(startAt);
    audioSourcesRef.current.push(source);
    audioPlayTimeRef.current = startAt + audioBuffer.duration;
    setSpeaking(true);
  };

  const stopAiPlayback = () => {
    audioSourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch {
        // AudioBufferSourceNode can only be stopped once.
      }
    });
    audioSourcesRef.current = [];
    if (audioContextRef.current) {
      audioPlayTimeRef.current = audioContextRef.current.currentTime;
    } else {
      audioPlayTimeRef.current = 0;
    }
    setSpeaking(false);
  };

  const extractEventText = (eventId?: number, payload?: any) => {
    if (!payload) {
      return '';
    }
    if (eventId === 451 && Array.isArray(payload.results)) {
      return payload.results.map((item: any) => item.text).filter(Boolean).join('');
    }
    if (typeof payload.content === 'string') {
      return payload.content;
    }
    if (typeof payload.text === 'string') {
      return payload.text;
    }
    if (typeof payload.message === 'string') {
      return payload.message;
    }
    return '';
  };

  const sendText = () => {
    const content = input.trim();
    if (!content || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }
    wsRef.current.send(content);
    appendMessage('student', content);
    setCaption(content);
    setInput('');
  };

  const floatToPcm16 = (input: Float32Array, inputRate: number) => {
    const ratio = inputRate / ASR_SAMPLE_RATE;
    const outputLength = Math.max(1, Math.floor(input.length / ratio));
    const buffer = new ArrayBuffer(outputLength * 2);
    const view = new DataView(buffer);

    for (let index = 0; index < outputLength; index += 1) {
      const sourceIndex = index * ratio;
      const before = Math.floor(sourceIndex);
      const after = Math.min(before + 1, input.length - 1);
      const weight = sourceIndex - before;
      const sample = input[before] + (input[after] - input[before]) * weight;
      const clipped = Math.max(-1, Math.min(1, sample));
      view.setInt16(index * 2, Math.round(clipped * 32767), true);
    }

    return buffer;
  };

  const getRms = (input: Float32Array) => {
    let sum = 0;
    for (let index = 0; index < input.length; index += 1) {
      sum += input[index] * input[index];
    }
    return Math.sqrt(sum / input.length);
  };

  const getSpeechThreshold = () => {
    const noiseFloor = noiseFloorRef.current || 0;
    const dynamicThreshold = Math.max(MIN_SPEECH_RMS_THRESHOLD, noiseFloor * 3.2);
    return speaking ? Math.max(dynamicThreshold, BARGE_IN_RMS_THRESHOLD) : dynamicThreshold;
  };

  const markUserSpeaking = () => {
    if (userSpeakingRef.current) {
      return;
    }
    stopAiPlayback();
    userSpeakingRef.current = true;
    speechStartedAtRef.current = performance.now();
    silenceStartedAtRef.current = 0;
    setUserSpeaking(true);
    setCaption('我在听你说，停顿后会自动提交给 AI 面试官。');
  };

  const submitCurrentSpeech = () => {
    if (!userSpeakingRef.current) {
      return;
    }
    userSpeakingRef.current = false;
    speechStartedAtRef.current = 0;
    silenceStartedAtRef.current = 0;
    setUserSpeaking(false);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send('__end_asr__');
    }
    setCaption('回答已提交，等待 AI 面试官追问。');
  };

  const startContinuousListening = async () => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN || listeningRef.current) {
      return;
    }
    try {
      await ensureAudioContext();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      const micContext = new AudioContext();
      const source = micContext.createMediaStreamSource(stream);
      const processor = micContext.createScriptProcessor(4096, 1, 1);
      const silentGain = micContext.createGain();
      silentGain.gain.value = 0;

      processor.onaudioprocess = (event) => {
        const currentWs = wsRef.current;
        if (!currentWs || currentWs.readyState !== WebSocket.OPEN) {
          return;
        }
        const inputData = event.inputBuffer.getChannelData(0);
        const now = performance.now();
        const rms = getRms(inputData);
        const calibrating = now - micStartedAtRef.current < NOISE_CALIBRATION_MS && !speaking;

        if (calibrating) {
          noiseSampleCountRef.current += 1;
          noiseFloorRef.current += (rms - noiseFloorRef.current) / noiseSampleCountRef.current;
          return;
        }

        const hasVoice = rms >= getSpeechThreshold();

        if (hasVoice) {
          voiceFrameCountRef.current += 1;
          if (!userSpeakingRef.current && voiceFrameCountRef.current < VOICE_FRAME_COUNT_TO_START) {
            return;
          }
          markUserSpeaking();
          currentWs.send(floatToPcm16(inputData, micContext.sampleRate));
          silenceStartedAtRef.current = 0;
          return;
        }

        voiceFrameCountRef.current = 0;

        if (!userSpeakingRef.current) {
          return;
        }

        currentWs.send(floatToPcm16(inputData, micContext.sampleRate));
        if (!silenceStartedAtRef.current) {
          silenceStartedAtRef.current = now;
        }
        const speechMs = now - speechStartedAtRef.current;
        const silenceMs = now - silenceStartedAtRef.current;
        if (speechMs >= MIN_ANSWER_MS && silenceMs >= SILENCE_TO_SUBMIT_MS) {
          submitCurrentSpeech();
        }
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(micContext.destination);

      micStreamRef.current = stream;
      micContextRef.current = micContext;
      micSourceRef.current = source;
      micProcessorRef.current = processor;
      micSilentGainRef.current = silentGain;
      listeningRef.current = true;
      micStartedAtRef.current = performance.now();
      noiseFloorRef.current = 0;
      noiseSampleCountRef.current = 0;
      voiceFrameCountRef.current = 0;
      setListening(true);
    } catch (error: any) {
      message.error(error?.message || '无法打开麦克风，请检查浏览器权限');
      setCaption('麦克风没有打开，AI 面试官听不到你的回答。请允许浏览器麦克风权限后重新开始。');
    }
  };

  const stopMic = (sendEndAsr = true) => {
    micProcessorRef.current?.disconnect();
    micSourceRef.current?.disconnect();
    micSilentGainRef.current?.disconnect();
    micStreamRef.current?.getTracks().forEach((track) => track.stop());
    micContextRef.current?.close();
    micProcessorRef.current = null;
    micSourceRef.current = null;
    micSilentGainRef.current = null;
    micStreamRef.current = null;
    micContextRef.current = null;
    listeningRef.current = false;
    userSpeakingRef.current = false;
    micStartedAtRef.current = 0;
    noiseFloorRef.current = 0;
    noiseSampleCountRef.current = 0;
    voiceFrameCountRef.current = 0;
    speechStartedAtRef.current = 0;
    silenceStartedAtRef.current = 0;
    setListening(false);
    setUserSpeaking(false);

    if (sendEndAsr && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send('__end_asr__');
      setCaption('回答已提交，等待 AI 面试官追问。');
    }
  };

  const finishInterview = () => {
    stopMic(false);
    stopAiPlayback();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send('__finish__');
    }
    wsRef.current?.close();
  };

  return (
    <div className="student-mock-call-shell">
      <header className="student-mock-call-header">
        <button type="button" className="student-ai-chat-back" onClick={() => navigate('/learning-home')}>
          <ArrowLeftOutlined />
        </button>
        <h1>AI 模拟面试</h1>
        <div className="student-mock-call-user">
          <span>{loginSession?.studentName || '学员同学'}</span>
          <Avatar icon={<UserOutlined />} />
        </div>
      </header>

      <main className="student-mock-call-main">
        <section className="student-mock-call-stage">
          <div className={`student-mock-call-avatar${speaking ? ' is-speaking' : ''}`}>
            <div className="student-mock-call-rings" />
            <div className="student-mock-call-face">AI</div>
          </div>
          <h2>
            AI 面试官<span>正在候场</span>
          </h2>
          <p>{caption}</p>
          <div className="student-mock-call-controls">
            {!connected ? (
              <Button
                className="student-mock-call-primary"
                type="primary"
                icon={<PhoneOutlined />}
                loading={connecting}
                onClick={startInterview}
              >
                开始模拟面试
              </Button>
            ) : (
              <Button danger icon={<DisconnectOutlined />} onClick={finishInterview}>
                结束通话
              </Button>
            )}
          </div>
          <div className="student-mock-call-role">
            <Input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              disabled={connected || connecting}
              placeholder="你要模拟的面试岗位"
            />
            <Tag color={connected ? 'green' : connecting ? 'orange' : 'default'}>
              {connected ? '通话中' : connecting ? '连接中' : '未开始'}
            </Tag>
            {connected ? (
              <Tag color={userSpeaking ? 'orange' : listening ? 'blue' : 'red'} icon={<AudioOutlined />}>
                {userSpeaking ? '正在听你说' : listening ? '自动监听中' : '麦克风未开'}
              </Tag>
            ) : null}
          </div>
          {session ? <span className="student-mock-call-session">会话 #{session.id}</span> : null}
        </section>

        <section className="student-mock-call-transcript">
          {messages.slice(-6).map((item) => (
            <article key={item.id} className={`student-mock-interview-message is-${item.role}`}>
              <strong>{item.role === 'interviewer' ? 'AI面试官' : item.role === 'student' ? '我' : '系统'}</strong>
              <p>{item.content}</p>
            </article>
          ))}
        </section>

        <footer className="student-mock-call-text">
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onPressEnter={sendText}
            disabled={!connected}
            placeholder="也可以临时文字回答"
          />
          <Button type="primary" icon={<SendOutlined />} disabled={!connected || !input.trim()} onClick={sendText}>
            发送
          </Button>
        </footer>
      </main>
    </div>
  );
}
