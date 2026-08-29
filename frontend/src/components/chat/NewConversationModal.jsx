import Modal from '../common/Modal';
import UserSearch from './UserSearch';
import * as conversationService from '../../services/conversation.service';

export default function NewConversationModal({ open, onClose, onCreated }) {
  const handleSelect = async (user) => {
    const conversation = await conversationService.startPrivateConversation(user.id);
    onCreated(conversation);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Nouvelle conversation">
      <UserSearch onSelect={handleSelect} />
    </Modal>
  );
}
