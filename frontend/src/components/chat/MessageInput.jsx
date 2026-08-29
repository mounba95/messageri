import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Paperclip, Send, Smile, X, Loader2, Mic, Square, Trash2 } from 'lucide-react';
import { fullName } from '../../utils/format';

// Chargé à la demande : la librairie embarque tout le jeu d'emojis Unicode
// (~300 Ko) et n'a pas besoin d'alourdir le chargement initial de l'app.
const EmojiPicker = lazy(() => import('emoji-picker-react'));
import { getSocket } from '../../sockets/socket';
import * as uploadService from '../../services/upload.service';

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MessageInput({ conversationId, replyTo, onCancelReply, onSend }) {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const fileInputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const streamRef = useRef(null);
  const emojiPickerRef = useRef(null);

  useEffect(() => {
    if (!showEmoji) return undefined;
    const handleClickOutside = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmoji]);

  useEffect(() => {
    setText('');
    onCancelReply?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => () => {
    clearInterval(recordingTimerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (mediaRecorderRef.current?.state === 'recording') {
      getSocket()?.emit('message:stopRecording', { conversationId });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emitTyping = () => {
    const socket = getSocket();
    if (!socket) return;
    socket.emit('message:typing', { conversationId });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('message:stopTyping', { conversationId });
    }, 2000);
  };

  const handleSend = () => {
    if (!text.trim()) return;
    onSend({ content: text.trim(), type: 'TEXT', replyToId: replyTo?.id });
    setText('');
    getSocket()?.emit('message:stopTyping', { conversationId });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadService.uploadFile(file);
      onSend({
        type: uploaded.messageType,
        replyToId: replyTo?.id,
        attachments: [
          {
            fileName: uploaded.fileName,
            fileUrl: uploaded.fileUrl,
            storageKey: uploaded.storageKey,
            mimeType: uploaded.mimeType,
            fileSize: uploaded.fileSize,
          },
        ],
      });
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert(err.response?.data?.message || "Échec de l'envoi du fichier");
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
      getSocket()?.emit('message:recording', { conversationId });
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert("Impossible d'accéder au microphone. Vérifiez les autorisations du navigateur.");
    }
  };

  const stopRecording = (send) => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    clearInterval(recordingTimerRef.current);
    setIsRecording(false);
    getSocket()?.emit('message:stopRecording', { conversationId });

    recorder.onstop = async () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (!send || audioChunksRef.current.length === 0) return;

      const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
      setUploading(true);
      try {
        const uploaded = await uploadService.uploadAudio(blob);
        onSend({
          type: 'AUDIO',
          replyToId: replyTo?.id,
          attachments: [
            {
              fileName: uploaded.fileName,
              fileUrl: uploaded.fileUrl,
              storageKey: uploaded.storageKey,
              mimeType: uploaded.mimeType,
              fileSize: uploaded.fileSize,
            },
          ],
        });
      } catch (err) {
        // eslint-disable-next-line no-alert
        alert(err.response?.data?.message || "Échec de l'envoi du message vocal");
      } finally {
        setUploading(false);
      }
    };
    recorder.stop();
  };

  if (isRecording) {
    return (
      <div className="border-t border-slate-200 bg-white flex items-center gap-3 px-4 py-3">
        <button onClick={() => stopRecording(false)} className="text-slate-400 hover:text-red-600" title="Annuler">
          <Trash2 size={20} />
        </button>
        <span className="flex items-center gap-2 text-sm text-red-600 flex-1">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
          Enregistrement... {formatDuration(recordingSeconds)}
        </span>
        <button
          onClick={() => stopRecording(true)}
          className="h-10 w-10 flex items-center justify-center rounded-full bg-brand-700 text-white hover:bg-brand-800"
          title="Envoyer le message vocal"
        >
          <Square size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-200 bg-white">
      {replyTo && (
        <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-100">
          <div className="text-xs">
            <p className="font-medium text-brand-700">Réponse à {fullName(replyTo.sender)}</p>
            <p className="text-slate-500 truncate max-w-md">{replyTo.content || 'Pièce jointe'}</p>
          </div>
          <button onClick={onCancelReply} className="text-slate-400 hover:text-slate-600">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2 px-3 py-3">
        <input ref={fileInputRef} type="file" hidden onChange={handleFileChange} />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="h-10 w-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 flex-shrink-0"
          title="Joindre un fichier"
        >
          {uploading ? <Loader2 size={20} className="animate-spin" /> : <Paperclip size={20} />}
        </button>

        <div className="relative" ref={emojiPickerRef}>
          <button
            onClick={() => setShowEmoji((v) => !v)}
            className="h-10 w-10 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 flex-shrink-0"
            title="Emoji"
          >
            <Smile size={20} />
          </button>
          {showEmoji && (
            <div className="absolute bottom-12 left-0 z-20 w-[min(320px,calc(100vw-1.5rem))]">
              <Suspense
                fallback={
                  <div className="w-full h-[400px] bg-white shadow-lg border border-slate-200 rounded-lg flex items-center justify-center text-sm text-slate-400">
                    Chargement...
                  </div>
                }
              >
                <EmojiPicker
                  onEmojiClick={(emojiData) => {
                    setText((t) => t + emojiData.emoji);
                    setShowEmoji(false);
                  }}
                  emojiStyle="native"
                  searchPlaceholder="Rechercher un emoji..."
                  width="100%"
                  height={360}
                  previewConfig={{ showPreview: false }}
                />
              </Suspense>
            </div>
          )}
        </div>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            emitTyping();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Écrivez votre message..."
          rows={1}
          className="flex-1 resize-none rounded-2xl border border-slate-300 px-4 py-2.5 text-sm max-h-32 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />

        {text.trim() ? (
          <button
            onClick={handleSend}
            className="h-10 w-10 flex items-center justify-center rounded-full bg-brand-700 text-white hover:bg-brand-800 flex-shrink-0"
            title="Envoyer"
          >
            <Send size={18} />
          </button>
        ) : (
          <button
            onClick={startRecording}
            disabled={uploading}
            className="h-10 w-10 flex items-center justify-center rounded-full bg-brand-700 text-white hover:bg-brand-800 disabled:opacity-40 flex-shrink-0"
            title="Message vocal"
          >
            <Mic size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
