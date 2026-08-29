import { Download } from 'lucide-react';
import { iconForMime, labelForMime, humanFileSize } from '../../utils/fileIcons';

export default function AttachmentPreview({ attachment }) {
  const isImage = attachment.mimeType.startsWith('image/');
  const isAudio = attachment.mimeType.startsWith('audio/');

  if (isAudio) {
    return (
      <audio controls preload="metadata" className="max-w-[260px] h-10" src={attachment.fileUrl}>
        Votre navigateur ne supporte pas la lecture audio.
      </audio>
    );
  }

  if (isImage) {
    return (
      <div className="relative group/img max-w-xs">
        <a href={attachment.fileUrl} target="_blank" rel="noreferrer" className="block">
          <img src={attachment.fileUrl} alt={attachment.fileName} className="rounded-lg max-h-64 object-cover" />
        </a>
        <a
          href={attachment.fileUrl}
          download={attachment.fileName}
          title="Télécharger l'image"
          className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity hover:bg-black/70"
        >
          <Download size={16} />
        </a>
      </div>
    );
  }

  const Icon = iconForMime(attachment.mimeType);

  return (
    <a
      href={attachment.fileUrl}
      download={attachment.fileName}
      title={`Télécharger ${attachment.fileName}`}
      className="flex items-center gap-3 bg-white/70 border border-slate-200 rounded-lg px-3 py-2 max-w-xs hover:bg-white"
    >
      <div className="h-10 w-10 rounded-md bg-brand-100 text-brand-700 flex items-center justify-center flex-shrink-0">
        <Icon size={20} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-800 truncate">{attachment.fileName}</p>
        <p className="text-xs text-slate-500">
          {labelForMime(attachment.mimeType)} · {humanFileSize(attachment.fileSize)}
        </p>
      </div>
      <Download size={16} className="text-slate-400 flex-shrink-0" />
    </a>
  );
}
