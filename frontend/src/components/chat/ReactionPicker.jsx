const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export default function ReactionPicker({ onPick, onClose }) {
  return (
    <div
      className="absolute z-20 bottom-full mb-1 bg-white shadow-lg border border-slate-200 rounded-full px-1.5 py-1 flex gap-0.5"
      onMouseLeave={onClose}
    >
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => onPick(emoji)}
          className="text-lg hover:scale-125 transition-transform p-1.5"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
