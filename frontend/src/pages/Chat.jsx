import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { useAuth } from '../contexts/AuthContext';
import { useConversations } from '../hooks/useConversations';
import * as conversationService from '../services/conversation.service';

export default function Chat() {
  const { user } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { conversations, setConversations, loading, reload, markConversationReadLocally } = useConversations({
    activeConversationId: conversationId,
    currentUserId: user.id,
  });
  const [activeConversation, setActiveConversation] = useState(null);

  useEffect(() => {
    if (!conversationId) {
      setActiveConversation(null);
      return;
    }
    const fromList = conversations.find((c) => c.id === conversationId);
    if (fromList) {
      setActiveConversation(fromList);
    } else {
      conversationService.getConversation(conversationId).then(setActiveConversation).catch(() => navigate('/chat'));
    }
  }, [conversationId, conversations, navigate]);

  const handleSelect = (conv) => {
    navigate(`/chat/${conv.id}`);
  };

  const handleCreated = (conv) => {
    setConversations((prev) => (prev.some((c) => c.id === conv.id) ? prev : [conv, ...prev]));
    navigate(`/chat/${conv.id}`);
  };

  const handleConversationLeft = () => {
    setConversations((prev) => prev.filter((c) => c.id !== activeConversation.id));
    navigate('/chat');
  };

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <div className={`${activeConversation ? 'hidden sm:flex' : 'flex'} w-full sm:w-auto`}>
        <Sidebar
          conversations={conversations}
          loading={loading}
          currentUserId={user.id}
          activeId={activeConversation?.id}
          onSelect={handleSelect}
          onConversationCreated={handleCreated}
        />
      </div>

      <div className={`${activeConversation ? 'flex' : 'hidden sm:flex'} flex-1 min-w-0`}>
        {activeConversation ? (
          <ChatWindow
            key={activeConversation.id}
            conversation={activeConversation}
            currentUser={user}
            conversations={conversations}
            onBack={() => navigate('/chat')}
            onConversationUpdated={reload}
            onConversationLeft={handleConversationLeft}
            markConversationReadLocally={markConversationReadLocally}
          />
        ) : (
          <div className="flex-1 hidden sm:flex flex-col items-center justify-center text-slate-400 bg-[#f3f2ee]">
            <MessageSquare size={48} strokeWidth={1.2} />
            <p className="mt-3 text-sm">Sélectionnez une conversation pour commencer</p>
          </div>
        )}
      </div>
    </div>
  );
}
